// TypeScript interfaces for Sanity documents

export interface SiteSettings {
  _id: string
  _type: 'siteSettings'
  title: string
  description?: string
  logo?: {
    _type: 'image'
    asset: {
      _ref: string
      _type: 'reference'
    }
    alt?: string
  }
  bannerImage?: {
    _type: 'image'
    asset: {
      _ref: string
      _type: 'reference'
    }
    alt?: string
  }
  bannerVideo?: string
  about?: {
    heading?: string
    content?: any[]
    image?: {
      _type: 'image'
      asset: {
        _ref: string
        _type: 'reference'
      }
      alt?: string
    }
  }
  vision?: {
    heading?: string
    content?: any[]
  }
  mission?: {
    heading?: string
    content?: any[]
  }
  seo?: {
    metaTitle?: string
    metaDescription?: string
    keywords?: string[]
    ogImage?: {
      _type: 'image'
      asset: {
        _ref: string
        _type: 'reference'
      }
      alt?: string
    }
  }
  contact?: {
    phone?: string
    email?: string
    address?: string
    hours?: string
  }
  socialMedia?: {
    facebook?: string
    instagram?: string
    twitter?: string
    linkedin?: string
    youtube?: string
  }
}

export interface Service {
  _id: string
  _type: 'service'
  name: string
  description?: string
  shortDescription?: string
  category?: {
    _ref: string
    _type: 'reference'
  }
  pricing?: any
  sessionOptions?: any
  requirements?: string[]
  contraindications?: string[]
  benefits?: string[]
  aftercareInstructions?: any[]
  images?: {
    _type: 'image'
    asset: {
      _ref: string
      _type: 'reference'
    }
    alt?: string
  }[]
  status: 'active' | 'inactive' | 'coming-soon'
  bookingSettings?: any
  displayOrder?: number
}

export interface BlogPost {
  _id: string
  _type: 'blog'
  title: string
  slug: {
    _type: 'slug'
    current: string
  }
  excerpt?: string
  featuredImage?: {
    _type: 'image'
    asset: {
      _ref: string
      _type: 'reference'
    }
    alt?: string
  }
  content?: any[]
  category?: {
    _ref: string
    _type: 'reference'
  }
  tags?: string[]
  author?: {
    _ref: string
    _type: 'reference'
  }
  publishedAt?: string
  featured?: boolean
  status: 'draft' | 'published'
  readingTime?: string
}