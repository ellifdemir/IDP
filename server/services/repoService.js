export async function getRepositories(octokit) {
  try {
    // Get authenticated user's repositories
    const repos = await octokit.paginate(octokit.repos.listForAuthenticatedUser, {
      type: 'all',
      sort: 'updated',
      direction: 'desc',
      per_page: 100,
    })

    // Filter repositories that have catalog-info.yaml
    // For performance, we'll check in parallel but limit to first 50 repos
    const reposToCheck = repos.slice(0, 50)
    const idpRepos = []
    
    // Check for catalog-info.yaml in parallel
    const checkPromises = reposToCheck.map(async (repo) => {
      try {
        await octokit.repos.getContent({
          owner: repo.owner.login,
          repo: repo.name,
          path: 'catalog-info.yaml',
        })
        
        // If we get here, catalog-info.yaml exists
        return {
          id: repo.name,
          name: repo.name,
          description: repo.description || '',
          url: repo.html_url,
          updatedAt: repo.updated_at,
          createdAt: repo.created_at,
          language: repo.language || 'Unknown',
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          defaultBranch: repo.default_branch,
          owner: repo.owner.login,
        }
      } catch (e) {
        // catalog-info.yaml doesn't exist, return null
        return null
      }
    })

    const results = await Promise.all(checkPromises)
    return results.filter(repo => repo !== null)
  } catch (error) {
    console.error('Error fetching repositories:', error)
    throw error
  }
}

export async function getRepositoryDetails(octokit, repoName) {
  try {
    // Get authenticated user info
    const { data: user } = await octokit.users.getAuthenticated()
    const owner = user.login

    const repo = await octokit.repos.get({
      owner,
      repo: repoName,
    })

    // Try to get catalog-info.yaml
    let catalogInfo = null
    try {
      const catalogFile = await octokit.repos.getContent({
        owner,
        repo: repoName,
        path: 'catalog-info.yaml',
      })
      
      if (catalogFile.data.content) {
        const content = Buffer.from(catalogFile.data.content, 'base64').toString('utf-8')
        catalogInfo = parseCatalogInfo(content)
      }
    } catch (e) {
      // catalog-info.yaml not found, use defaults
    }

    return {
      id: repo.data.name,
      name: repo.data.name,
      description: repo.data.description || '',
      url: repo.data.html_url,
      updatedAt: repo.data.updated_at,
      createdAt: repo.data.created_at,
      language: repo.data.language || 'Unknown',
      stars: repo.data.stargazers_count,
      forks: repo.data.forks_count,
      defaultBranch: repo.data.default_branch,
      owner: repo.data.owner.login,
      status: 'healthy', // Default status
      version: `v${repo.data.default_branch || 'main'}`,
      catalogInfo,
    }
  } catch (error) {
    if (error.status === 404) {
      throw new Error('Repository not found')
    }
    throw error
  }
}

function parseCatalogInfo(content) {
  // Simple YAML parsing for catalog-info.yaml
  // In production, use a proper YAML parser
  const ownerMatch = content.match(/owner:\s*(.+)/)
  const descriptionMatch = content.match(/description:\s*(.+)/)
  
  return {
    owner: ownerMatch ? ownerMatch[1].trim() : null,
    description: descriptionMatch ? descriptionMatch[1].trim() : null,
  }
}
