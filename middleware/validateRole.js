const validateRole = (roles = []) => {
  return (req, res, next) => {
    try {

      const perfil_id = req.userData?.perfil_id;

      console.log("ROL TOKEN:", perfil_id);
      console.log("ROLES PERMITIDOS:", roles);

      if (!perfil_id) {
        return res.status(401).json({
          status: "error",
          message: "No hay perfil en el token",
        });
      }

      if (!roles.includes(perfil_id)) {
        return res.status(403).json({
          status: "error",
          message: "No tienes permisos",
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        status: "error",
        message: "Error validando rol",
        error,
      });
    }
  };
};

module.exports = validateRole;
