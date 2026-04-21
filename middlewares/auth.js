const { getUser } = require("../service/auth")

function checkForAuthentication(req, res, next) {
    const tokenCookie = req.cookies?.token
    // console.log(tokenCookie)
    req.user = null
    if (!tokenCookie) {
        return next()
    }

    const token = tokenCookie
    const user = getUser(token)
    // console.log(user)

    req.user = user
    return next()
}

function restrictTo(roles = []) {
    return function(req, res, next) {
        if (!req.user) return res.redirect("/login")
        if (!roles.includes(req.user.role)) return res.end("/Unauthorized")

        return next()
    }
}


module.exports = {
    checkForAuthentication,
    restrictTo
}