export async function createRepo(octokit, { name, description, private: isPrivate }) {
  try {
    const owner = process.env.GITHUB_OWNER || 'your-username'
    
    const response = await octokit.repos.createForAuthenticatedUser({
      name,
      description,
      private: isPrivate || false,
      auto_init: false,
    })

    return response.data
  } catch (error) {
    if (error.status === 422) {
      throw new Error(`Repository "${name}" already exists`)
    }
    throw error
  }
}

export async function createFile(octokit, { owner, repo, path, content, message }) {
  try {
    const response = await octokit.repos.createOrUpdateFileContents({
      owner,
      repo,
      path,
      message,
      content: Buffer.from(content).toString('base64'),
    })

    return response.data
  } catch (error) {
    throw new Error(`Failed to create file ${path}: ${error.message}`)
  }
}
