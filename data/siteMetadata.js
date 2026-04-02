const siteMetadata = {
  title: 'Ultrared',
  author: 'Juha Rinne',
  headerTitle: 'Ultrared',
  description: 'Beyond the visible spectrum — software, projects, and writing by Juha Rinne',
  language: 'en-us',
  theme: 'system',
  siteUrl: 'https://ultrared-blog-v2.vercel.app/',
  siteRepo: 'https://github.com/juharin/ultrared-blog_v2',
  siteLogo: '/static/images/logo.png',
  socialBanner: '/static/images/twitter-card.png',
  email: 'address@yoursite.com',
  github: 'https://github.com/juharin',
  bluesky: 'https://bsky.app/profile/juharinne.bsky.social',
  youtube: 'https://youtube.com/@juharinne',
  linkedin: 'https://www.linkedin.com/in/juha-rinne',
  instagram: 'https://www.instagram.com/juharinne',
  locale: 'en-US',
  analytics: {
    umamiAnalytics: {
      umamiWebsiteId: process.env.NEXT_UMAMI_ID,
      src: 'https://analytics.eu.umami.is/script.js',
    },
  },
  comments: {
    provider: 'giscus',
    giscusConfig: {
      repo: process.env.NEXT_PUBLIC_GISCUS_REPO,
      repositoryId: process.env.NEXT_PUBLIC_GISCUS_REPOSITORY_ID,
      category: process.env.NEXT_PUBLIC_GISCUS_CATEGORY,
      categoryId: process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID,
      mapping: 'pathname',
      reactions: '1',
      metadata: '0',
      theme: 'light',
      darkTheme: 'transparent_dark',
      themeURL: '',
      lang: 'en',
    },
  },
  search: {
    provider: 'kbar',
    kbarConfig: {
      searchDocumentsPath: 'search.json',
    },
  },
}

module.exports = siteMetadata
