import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { createFile } from './githubService.js'
import { Octokit } from '@octokit/rest'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export async function pushTemplateFiles(octokit, { owner, repo, templateType, serviceName, description, team, dbSize, backupFrequency }) {
  const templatePath = join(__dirname, '..', 'templates', templateType)
  
  try {
    // Read template files
    const files = []
    
    // Try to read main.go
    try {
      let mainGo = readFileSync(join(templatePath, 'main.go'), 'utf-8')
      // Replace placeholders
      mainGo = mainGo
        .replace(/\{\{SERVICE_NAME\}\}/g, serviceName)
        .replace(/\{\{DESCRIPTION\}\}/g, description || '')
      files.push({ path: 'main.go', content: mainGo })
    } catch (e) {
      console.log('main.go not found, skipping...')
    }

    // Try to read catalog-info.yaml
    try {
      let catalogInfo = readFileSync(join(templatePath, 'catalog-info.yaml'), 'utf-8')
      // Replace placeholders
      catalogInfo = catalogInfo
        .replace(/\{\{SERVICE_NAME\}\}/g, serviceName)
        .replace(/\{\{DESCRIPTION\}\}/g, description || '')
        .replace(/\{\{TEAM\}\}/g, team || '')
      files.push({ path: 'catalog-info.yaml', content: catalogInfo })
    } catch (e) {
      console.log('catalog-info.yaml not found, skipping...')
    }

    // Try to read README.md
    try {
      let readme = readFileSync(join(templatePath, 'README.md'), 'utf-8')
      readme = readme
        .replace(/\{\{SERVICE_NAME\}\}/g, serviceName)
        .replace(/\{\{DESCRIPTION\}\}/g, description || '')
        .replace(/\{\{TEAM\}\}/g, team || '')
      files.push({ path: 'README.md', content: readme })
    } catch (e) {
      console.log('README.md not found, skipping...')
    }

    // Push all files
    for (const file of files) {
      await createFile(octokit, {
        owner,
        repo,
        path: file.path,
        content: file.content,
        message: `Add ${file.path} from ${templateType} template`,
      })
    }

    return { success: true, filesCreated: files.length }
  } catch (error) {
    console.error('Error pushing template files:', error)
    throw error
  }
}
