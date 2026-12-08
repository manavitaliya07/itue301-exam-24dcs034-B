const NodeCache = require('node-cache')

const DOCTORS_CACHE_KEY = 'doctors:all'
const cache = new NodeCache({ stdTTL: 60 })

const invalidateDoctorsCache = () => cache.del(DOCTORS_CACHE_KEY)

module.exports = { cache, DOCTORS_CACHE_KEY, invalidateDoctorsCache }
