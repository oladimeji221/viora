import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // the dashboard will live at https://<studioHost>.sanity.studio
  studioHost: process.env.SANITY_STUDIO_HOST || 'viora',
  deployment: { appId: 'dsoz6jxav4epuy5f9dlruljh' },
})
