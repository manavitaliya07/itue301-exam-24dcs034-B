const requestLogger = (req, res, next) => {
  const startedAt = process.hrtime.bigint()

  res.on('finish', () => {
    const elapsedMilliseconds = Number(process.hrtime.bigint() - startedAt) / 1e6
    const path = req.originalUrl.split('?')[0]
    console.log(
      `[${req.method}] [${path}] [${res.statusCode}] [${elapsedMilliseconds.toFixed(2)} ms]`,
    )
  })

  next()
}

module.exports = requestLogger
