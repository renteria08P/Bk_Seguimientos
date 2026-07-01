const jwt = require("jsonwebtoken");

module.exports = (request, response, next) => {
  let token = "";
  let decodedToken = {};

  const authorization = request.get("authorization");

  if (authorization && authorization.toLowerCase().startsWith("bearer")) {
    token = authorization.substring(7);
  }

  try {
    decodedToken = jwt.verify(token, process.env.PASWORDTOKEN);
  } catch (error) {
    return response.status(401).json({
      error: "Token Missing or Invalid",
    });
  }

  if (!token || !decodedToken.id) {
    return response.status(401).json({
      error: "Token Missing or Invalid",
    });
  }

  const { id: user_id, perfil } = decodedToken;

  request.user_id = user_id;
  request.userData = {
    id: user_id,
    perfil_id: decodedToken.perfil_id,
  };

  next();
};
