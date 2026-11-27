import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || '6egp4zqy',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // the dashboard will live at https://<studioHost>.sanity.studio
  studioHost: process.env.SANITY_STUDIO_HOST || 'viora',
  deployment: { appId: 'dsoz6jxav4epuy5f9dlruljh' },
  // where the built dashboard's files are served from (website: /admin)
  project: { basePath: process.env.SANITY_STUDIO_BASE_PATH || '/admin' },
})
