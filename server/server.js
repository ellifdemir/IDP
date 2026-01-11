import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { Octokit } from '@octokit/rest'
import axios from 'axios'
import * as k8s from '@kubernetes/client-node';
import { createRepo } from './services/githubService.js'
import { pushTemplateFiles } from './services/templateService.js'
import { getRepositories, getRepositoryDetails } from './services/repoService.js'
import 'dotenv/config'; 

dotenv.config()



const app = express();
const PORT = process.env.PORT || 5000;

const kc = new k8s.KubeConfig();
kc.loadFromDefault(); 

const k8sCustomApi = kc.makeApiClient(k8s.CustomObjectsApi);
const k8sApi = kc.makeApiClient(k8s.CoreV1Api); 


app.use(cors())
app.use(express.json())




// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'IDP Backend is running' })
})

// Get all services (repositories) - Katalog için temel liste
app.get('/api/services', async (req, res) => {
  try {
    const octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN,
    })

    const repos = await getRepositories(octokit)
    res.json({ services: repos })
  } catch (error) {
    console.error('Error fetching services:', error)
    if (error.status === 403) {
      return res.status(403).json({ error: 'GitHub API limitiniz doldu, lütfen biraz bekleyin' })
    }
    res.status(500).json({
      error: 'Servis listesi alınırken bir sorun oluştu.',
      details: error.response?.data
    })
  }
})


app.get('/api/services/:id', (req, res) => {
  const { id } = req.params;
  res.json({
    name: id,
    description: `${id} servisi için otomatik oluşturulan detaylar.`,
    status: 'healthy',
    defaultBranch: 'main',
    language: 'JavaScript',
    stars: 12,
    updatedAt: new Date().toISOString(),
    url: `https://github.com/user/${id}`,
    owner: 'Platform Team'
  });
});

// Veritabanı Oluşturma Endpoint'i 
app.post('/api/infrastructure/database', async (req, res) => {
  const { serviceName, env } = req.body;
  const dbName = `${serviceName}-db-${env}`;
  const k8sApi = kc.makeApiClient(k8s.CoreV1Api);

  try {
    const podManifest = {
      apiVersion: "v1",
      kind: "Pod",
      metadata: { name: dbName, labels: { app: "postgres" } },
      spec: {
        containers: [{
          name: "postgres",
          image: "postgres:15-alpine",
          env: [{ name: "POSTGRES_PASSWORD", value: "admin123" }]
        }]
      }
    };
    await k8sApi.createNamespacedPod('default', podManifest);
    res.json({ message: `${dbName} başarıyla oluşturuldu!` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Get service details
app.get('/api/services/:repoName', async (req, res) => {
  try {
    const { repoName } = req.params
    const octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN,
    })

    const repo = await getRepositoryDetails(octokit, repoName)
    res.json(repo)
  } catch (error) {
    console.error('Error fetching service details:', error)
    if (error.status === 403) {
      return res.status(403).json({ error: 'GitHub API limitiniz doldu, lütfen biraz bekleyin' })
    }
    const status = error.message === 'Repository not found' || error.status === 404 ? 404 : 500
    res.status(status).json({
      error: status === 404 ? 'Servis bulunamadı.' : 'Servis detayları alınırken beklenmedik bir hata oluştu.',
      details: error.response?.data
    })
  }
})

// Get all data (Repos, Commits, Security, FinOps Stats) - TÜM PORTALI BESLER
app.get('/api/portal-data', async (req, res) => {
  try {
    const octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN,
    })
    const owner = process.env.GITHUB_OWNER || 'ellifdemir'

    const { data: repos } = await octokit.repos.listForUser({
      username: owner,
      sort: 'updated',
      direction: 'desc',
      per_page: 100,
    })

    let totalVulnerabilities = 0;

    const detailedRepos = await Promise.all(repos.map(async (repo) => {
      let lastCommit = null
      let vulnerabilityCount = 0
      let status = 'Sağlıklı'
      let latency = null

      try {
        const { data: commits } = await octokit.repos.listCommits({
          owner: repo.owner.login,
          repo: repo.name,
          per_page: 1,
        })
        if (commits[0]) {
          lastCommit = {
            message: commits[0].commit.message,
            date: commits[0].commit.author.date,
            sha: commits[0].sha,
            status: 'Başarılı' 
          }
        }

        // Güvenlik Uyarıları (Dependabot)
        const { data: alerts } = await octokit.dependabot.listAlertsForRepo({
          owner: repo.owner.login,
          repo: repo.name,
          state: 'open',
        })
        vulnerabilityCount = alerts.length
        totalVulnerabilities += vulnerabilityCount

        // Varsayılan durum: Güvenlik açığı varsa bozuk
        status = vulnerabilityCount > 0 ? 'Bozuk' : 'Sağlıklı'

        // Homepage URL kontrolü 
        if (repo.homepage) {
          const start = Date.now()
          try {
            const response = await axios.get(repo.homepage, { timeout: 3000 })
            latency = Date.now() - start
            status = response.status === 200 ? 'Sağlıklı' : 'Bozuk'
          } catch (err) {
            latency = Date.now() - start
            status = 'Bozuk'
          }
        }
      } catch (e) {

      }

      return {
        ...repo,
        lastCommit,
        vulnerabilityCount,
        status,
        latency
      }
    }))

    // 3. Frontend sayfaları için Merkezi İstatistik Hesaplamaları (Master Stats)
    const repoCount = detailedRepos.length;
    const healthyCount = detailedRepos.filter(r => r.status === 'Sağlıklı').length;

    const estimatedCost = (repoCount * 450).toLocaleString();

    const securityScore = Math.max(0, 100 - (totalVulnerabilities * 5));

    res.json({
      services: detailedRepos,
      stats: {
        totalServices: repoCount,
        healthyServices: healthyCount,
        securityScore: securityScore,
        activeAlerts: totalVulnerabilities,
        totalCost: estimatedCost,
        uptime: "99.9"
      },
      pipelines: detailedRepos.slice(0, 5).map(r => ({
        name: r.name,
        status: r.status === 'Sağlıklı' ? 'Başarılı' : 'Başarısız',
        time: r.lastCommit?.date || r.updated_at
      }))
    })
  } catch (error) {
    console.error('Error fetching all data:', error)
    if (error.status === 403) {
      return res.status(403).json({ error: 'GitHub API limitiniz doldu, lütfen biraz bekleyin' })
    }
    res.status(500).json({ error: 'Portal verileri yüklenirken bir hata oluştu.' })
  }
})

// Get logs (workflow runs) - GERÇEK GITHUB ACTIONS LOGLARI

app.get('/api/logs/:repoName', async (req, res) => {
  const { repoName } = req.params;
  console.log(`📡 ${repoName} için CANLI LOGLAR çekiliyor...`);



try {
    const k8sApi = kc.makeApiClient(k8s.CoreV1Api);

    const podsRes = await k8sApi.listNamespacedPod({ namespace: 'default' }); 
    
    const pod = podsRes.items.find(p => 
      p.metadata.name.toLowerCase().includes(repoName.toLowerCase())
    );

    if (!pod) {
      console.log(`⚠️ ${repoName} için pod bulunamadı.`);
      return res.json({ logs: "Pod bulunamadı..." });
    }


    const logsRes = await k8sApi.readNamespacedPodLog({
      name: pod.metadata.name,
      namespace: 'default',
      tailLines: 100
    });

    const logData = typeof logsRes === 'string' ? logsRes : logsRes.body;
    res.json({ logs: logData });
    
  } catch (error) {
    console.error("❌ Log Çekme Hatası:", error.message);
    res.status(500).json({ error: "Kubernetes verisi okunamadı." });
  }
});

// ---  CREATE REPO ENDPOINT ---
app.post('/api/create-repo', async (req, res) => {
  try {
    // 1. Gelen verileri al
    const {
      repoName,
      description,
      templateType,
      team,
      dbSize,
      backupFrequency
    } = req.body;

    // Temel doğrulama
    if (!repoName || !templateType) {
      return res.status(400).json({ error: 'repoName and templateType are required' });
    }

    const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Transfer-Encoding': 'chunked',
    });

    // --- STEP 1: GITHUB REPO OLUŞTURMA ---
    res.write(JSON.stringify({ step: 1, message: 'GitHub Reposu oluşturuluyor...', progress: 25 }) + '\n');
    const repo = await createRepo(octokit, {
      name: repoName,
      description: description || `Service created from ${templateType} template`,
      private: false,
    });

    // --- STEP 2: CI/CD YAPILANDIRMA (SİMÜLASYON) ---
    res.write(JSON.stringify({ step: 2, message: 'CI/CD Pipeline yapılandırılıyor...', progress: 50, repoUrl: repo.html_url }) + '\n');
    await new Promise(resolve => setTimeout(resolve, 1000));

    // --- STEP 3: DOSYALARI PUSH ETME ---
    res.write(JSON.stringify({ step: 3, message: 'Şablon dosyaları GitHub\'a yükleniyor...', progress: 75 }) + '\n');
    await pushTemplateFiles(octokit, {
      owner: process.env.GITHUB_OWNER || 'ellifdemir',
      repo: repoName,
      templateType,
      serviceName: repoName,
      description,
      team,
      dbSize,
      backupFrequency,
    });

    // --- STEP 4: ARGOCD UYGULAMASI OLUŞTURMA ---
    res.write(JSON.stringify({ step: 4, message: 'ArgoCD Uygulaması oluşturuluyor...', progress: 100 }) + '\n');

    const argocdAppManifest = {
      apiVersion: "argoproj.io/v1alpha1",
      kind: "Application",
      metadata: {
        name: repoName.toLowerCase(),
        namespace: "argocd"
      },
      spec: {
        project: "default",
        source: {
          repoURL: `https://github.com/ellifdemir/${repoName}.git`,
          targetRevision: "HEAD",
          path: "k8s"
        },
        destination: {
          server: "https://kubernetes.default.svc",
          namespace: "default"
        },
        syncPolicy: {
          automated: { selfHeal: true, prune: true }
        }
      }
    };

    try {
      console.log("🚀 ArgoCD Application objesi nesne yapısıyla oluşturuluyor...");

      await k8sCustomApi.createNamespacedCustomObject({
        group: "argoproj.io",
        version: "v1alpha1",
        namespace: "argocd",
        plural: "applications",
        body: argocdAppManifest
      });

      console.log(`✅ ArgoCD Application başarıyla oluşturuldu: ${repoName}`);
    } catch (err) {
      // Hata detayını daha net görebilmek için
      console.error("❌ ArgoCD Kritik Hata:", err.body?.message || err.message);
    }

    // İŞLEM BAŞARIYLA BİTTİ - Tek bir yanıt gönder
    res.end(JSON.stringify({ success: true, repoUrl: repo.html_url }));

  } catch (error) {
    console.error('❌ KRİTİK HATA:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: error.message });
    }
  }
});


// Kubernetes Cluster Status
app.get('/api/k8s/status', async (req, res) => {
  try {
    const kc = new k8s.KubeConfig();
    kc.loadFromDefault();
    kc.setCurrentContext('kind-idp-portal');
    const k8sApi = kc.makeApiClient(k8s.CoreV1Api);

    // Güvenli olmayan bağlantı uyarısını susturmak için geliştirme ortamı ayarı
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

    console.log("🔍 K8s API'ye istek atılıyor...");
    const response = await k8sApi.listNode();

    // Kütüphane versiyonuna göre veriyi bul (body içinde veya doğrudan response içinde)
    const items = response.body?.items || response.items || [];

    if (items.length > 0) {
      console.log(`✅ ${items.length} adet node başarıyla yakalandı.`);
      const nodes = items.map(node => ({
        name: node.metadata.name,
        status: node.status.conditions?.find(c => c.type === 'Ready')?.status === 'True' ? 'Ready' : 'NotReady',
        roles: ['control-plane'],
        version: node.status.nodeInfo.kubeletVersion
      }));
      return res.json({ nodes });
    } else {
      console.warn("⚠️ Küme bağlı ama hiç node (düğüm) bulunamadı.");
      return res.json({ nodes: [], message: "Küme boş görünüyor." });
    }

  } catch (error) {
    console.error('❌ KRİTİK HATA:', error.message);
    res.status(500).json({ error: 'Bağlantı hatası', detail: error.message });
  }
});


app.listen(PORT, () => {
  console.log(`🚀 IDP Backend server running on http://localhost:${PORT}`)
})



app.get('/api/metrics/:repoName', async (req, res) => {
  try {
    const { repoName } = req.params;
    const metricsClient = kc.makeApiClient(k8s.CustomObjectsApi);
    
    console.log(`📊 ${repoName} için metrik sorgulanıyor...`);

    const response = await metricsClient.listNamespacedCustomObject({
      group: "metrics.k8s.io",
      version: "v1beta1",
      namespace: "default",
      plural: "pods"
    });

    const items = response.body?.items || response.items || [];

    // TEŞHİS LOGU: Kümede şu an hangi podlar takip ediliyor görelim
    console.log("🔍 K8s'teki Mevcut Podlar:", items.map(p => p.metadata.name));

    const podMetric = items.find(p => 
      p.metadata.name.toLowerCase().includes(repoName.toLowerCase())
    );

    if (!podMetric) {
      console.log(`⚠️ Uyarı: ${repoName} ismini içeren bir pod metrik listesinde bulunamadı.`);
      return res.json({ repoName, data: [], message: "Pod henüz metrik sunmuyor." });
    }

    const cpuRaw = podMetric.containers[0].usage.cpu; 
    const memRaw = podMetric.containers[0].usage.memory;

    const formattedData = {
      time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      cpu: Math.round(parseInt(cpuRaw) / 1000000), // nanocores -> milicores
      ram: Math.round(parseInt(memRaw) / 1024)      // Ki -> MB
    };

    console.log(`📈 BAŞARILI -> CPU: ${formattedData.cpu}, RAM: ${formattedData.ram}`);
    return res.json({ repoName, data: [formattedData] }); 
    
  } catch (error) {
    console.error("❌ Metrik Hatası Detayı:", error.body?.message || error.message);
    if (!res.headersSent) {
      res.status(500).json({ error: "Veriler alınamadı." });
    }
  }
});




app.get('/api/docs/:repoName', async (req, res) => {
  try {
    const { repoName } = req.params;
    const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });
    const owner = process.env.GITHUB_OWNER || 'ellifdemir';

    // 1. Reponun README.md içeriğini çek
    const { data } = await octokit.repos.getContent({
      owner,
      repo: repoName,
      path: 'README.md'
    });

    // 2. Base64 formatındaki içeriği çöz (decode)
    const content = Buffer.from(data.content, 'base64').toString('utf-8');

    res.json({
      repoName,
      content,
      html_url: data.html_url
    });
  } catch (error) {
    if (error.status === 403) {
      return res.status(403).json({ error: 'GitHub API limitiniz doldu, lütfen biraz bekleyin' });
    }
    if (error.status === 404) {
      res.status(404).json({ error: "README.md dosyası bulunamadı." });
    } else {
      res.status(500).json({ error: 'Dokümantasyon yüklenirken bir hata oluştu.' });
    }
  }
});



