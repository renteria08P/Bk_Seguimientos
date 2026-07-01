const EstructuraApi = require("../../helpers/estructuraApi");
const associations = require("../../models/asociations");
const Requisitos_Certificacion = require("../../models/Requisitos Certificacion/Requisitos");
const Documentos_Certificacion = require("../../models/Documentos Certificacion/Documentos_Certificacion");
const Asignacion = require("../../models/Asignacion/Asignacion");
const Documentos = require("../../models/Documento/Documento");
const { Pool } = require("pg");
const { pgConfig } = require("../../config/connection");
const returnPath = require("../../helpers/returnPath");

const pool = new Pool(pgConfig);

exports.allDocumentosCertificaciones = async (req, res) => {
  const estructuraApi = new EstructuraApi();
  try {
    const documentosCert = await Documentos_Certificacion.findAll();
    if (documentosCert.length > 0) {
      estructuraApi.setResultado(documentosCert);
    } else {
      estructuraApi.setEstado(404, "error", "No hay ningun registro");
    }
  } catch (err) {
    console.error("Error al obtener certificaciones:", err);
    estructuraApi.setEstado(500, "error", "Error interno del servidor");
  }
  res.json(estructuraApi.toResponse());
};

exports.createDocumentosCertificaciones = async (req, res) => {
  const estructuraApi = new EstructuraApi();

  try {
    if (req.file != null) {
      const documento = req.body.documento;
      const { requisito_id } = req.body;
      let { asignacion_id } = req.body;

      // Control de limpieza contra el string 'null'
      if (asignacion_id === "null" || asignacion_id === "" || !asignacion_id) {
        asignacion_id = null;
      } else {
        asignacion_id = parseInt(asignacion_id, 10);
      }

      const newDocument = {
        documento: documento,
        ruta: returnPath(req.file.path),
      };

      const doc = await Documentos.create(newDocument);
      const newRegistro = await Documentos_Certificacion.create({
        asignacion_id,
        documento_id: doc.dataValues.id_documento,
        estado: "Por Aprobar",
        requisito_id,
      });

      estructuraApi.setEstado(
        "SUC-001",
        "success",
        "Documento certificado con exito",
      );
      estructuraApi.setResultado(newRegistro);
    } else {
      estructuraApi.setEstado(
        400,
        "error",
        "No se ha proporcionado ningún archivo",
      );
    }
  } catch (err) {
    console.error("Error en createDocumentosCertificaciones:", err);
    estructuraApi.setEstado(
      500,
      "error",
      err.message || "Error al procesar el archivo",
    );
  }
  res.json(estructuraApi.toResponse());
};

exports.deleteDocumentosCertificaciones = async (req, res) => {
  const estructuraApi = new EstructuraApi();
  const { id_documentos_cert } = req.params;

  try {
    // Sanitizado usando parámetros ($1) para evitar Inyección SQL
    const verifyEstado = await pool.query(
      `
            SELECT documentos_certificacion.id_documentos_cert, documentos_certificacion.estado
            FROM documentos_certificacion
            WHERE documentos_certificacion.id_documentos_cert = $1
            AND documentos_certificacion.estado = 'Por Aprobar'
        `,
      [id_documentos_cert],
    );

    if (verifyEstado.rows.length > 0) {
      const DocumentosCert = await Documentos_Certificacion.destroy({
        where: { id_documentos_cert },
      });
      estructuraApi.setEstado(
        "SUC-001",
        "success",
        "Documento eliminado con exito",
      );
      estructuraApi.setResultado(DocumentosCert);
    } else {
      estructuraApi.setEstado(
        207,
        "error",
        "Este documento no podra ser eliminado",
      );
    }
  } catch (err) {
    console.error("Error en deleteDocumentosCertificaciones:", err);
    estructuraApi.setEstado(
      500,
      "error",
      "Error al intentar eliminar el documento",
    );
  }
  res.json(estructuraApi.toResponse());
};

exports.cambiarEstado = async (req, res) => {
  const estructuraApi = new EstructuraApi();
  const { id_documentos_cert } = req.params;
  const requisito = req.body.requisito_id;
  const { estado } = req.body;
  const { asignacion_id } = req.body;

  try {
    // Sanitizado usando parámetros ($1, $2)
    const VerifyAprobaddo = await pool.query(
      `
            SELECT documentos_certificacion.id_documentos_cert, documentos_certificacion.estado
            FROM documentos_certificacion
            WHERE documentos_certificacion.id_documentos_cert = $1
            AND documentos_certificacion.requisito_id = $2
            AND documentos_certificacion.estado = 'Aprobado'
        `,
      [id_documentos_cert, requisito],
    );

    if (VerifyAprobaddo.rows.length == 1) {
      estructuraApi.setEstado(
        207,
        "error",
        "Ya se aprobo la cantidad maxima de documentos para esta fase",
      );
    } else {
      const DocumentosCert = await Documentos_Certificacion.findOne({
        where: { id_documentos_cert },
      });
      if (DocumentosCert) {
        DocumentosCert.estado = estado;
        await DocumentosCert.save();
        estructuraApi.setEstado(
          "SUC-001",
          "success",
          "Estado registrado con exito",
        );
        if (estado == "Aprobado") {
          await finalizar(asignacion_id);
        }
      } else {
        estructuraApi.setEstado(
          404,
          "error",
          "No se encontró el registro especificado",
        );
      }
    }
  } catch (err) {
    console.error("Error en cambiarEstado:", err);
    estructuraApi.setEstado(
      500,
      "error",
      "Error al cambiar el estado del documento",
    );
  }
  res.json(estructuraApi.toResponse());
};

exports.getDocumentosByRequisito = async (req, res) => {
  const estructuraApi = new EstructuraApi();
  const { asignacion_id } = req.body;
  const { requisito_id } = req.body;

  try {
    // Sanitizado usando parámetros ($1, $2)
    const DocumentosCertificaciones = await pool.query(
      `
            SELECT documentos_certificacion.id_documentos_cert,
                   documentos_certificacion.asignacion_id,
                   documentos_certificacion.requisito_id,
                   documentos_certificacion.documento_id,
                   documentos_certificacion.estado,
                   requisitos_certificacion.nombre
            FROM documentos_certificacion
            JOIN requisitos_certificacion ON documentos_certificacion.requisito_id = requisitos_certificacion.id_requisito_cert 
            WHERE documentos_certificacion.asignacion_id = $1 
            AND documentos_certificacion.requisito_id = $2
        `,
      [asignacion_id, requisito_id],
    );

    if (DocumentosCertificaciones.rows.length > 0) {
      estructuraApi.setResultado(DocumentosCertificaciones.rows);
    } else {
      estructuraApi.setEstado(
        404,
        "error",
        " No existen documentos de esta fase",
      );
    }
  } catch (err) {
    console.error("Error en getDocumentosByRequisito:", err);
    estructuraApi.setEstado(
      500,
      "error",
      "Error al consultar los documentos por requisito",
    );
  }
  res.json(estructuraApi.toResponse());
};

exports.getAprendicesPorCertificar = async (req, res) => {
  const estructuraApi = new EstructuraApi();
  const { id_centro, id_perfil } = req.query;

  try {
    if (!id_centro || !id_perfil) {
      estructuraApi.setEstado(400, "error", "Missing id_centro or id_perfil");
      return res.json(estructuraApi.toResponse());
    }

    let whereCondition = "WHERE asignacion.estado_fase_id = 3";

    if (id_perfil !== "4") {
      whereCondition += ` AND aprendices.id_centro_formacion = $1`;
    }

    const query = `
            SELECT 
                asignacion.id_asignacion,
                asignacion.aprendiz_id,
                asignacion.usuario_responsable_id,
                TO_CHAR(asignacion.fecha_seguimiento_inicial, 'YYYY/MM/DD') AS fecha_seguimiento_inicial,
                TO_CHAR(asignacion.fecha_seguimiento_parcial, 'YYYY/MM/DD') AS fecha_seguimiento_parcial,
                TO_CHAR(asignacion.fecha_seguimiento_final, 'YYYY/MM/DD') AS fecha_seguimiento_final,
                novedades.tipo_novedad,
                aprendices.nombres AS nombre_aprendiz,
                aprendices.apellidos AS apellido_aprendiz,
                aprendices.identificacion,
                usuario.nombres AS nombre_usuario,
                usuario.apellidos AS apellido_usuario,
                estado_fase.estado_fase
            FROM asignacion
            JOIN aprendices ON aprendices.id_aprendiz = asignacion.aprendiz_id
            JOIN usuario ON usuario.id_usuario = asignacion.usuario_responsable_id
            JOIN estado_fase ON estado_fase.id_estado_fase = asignacion.estado_fase_id
            LEFT JOIN novedades ON novedades.id_novedad = asignacion.novedad_id
            ${whereCondition}
        `;

    const Lista =
      id_perfil !== "4"
        ? await pool.query(query, [id_centro])
        : await pool.query(query);

    if (Lista.rows.length > 0) {
      estructuraApi.setResultado(Lista.rows);
    } else {
      estructuraApi.setEstado(
        404,
        "error",
        "No existen aprendices en esta fase",
      );
    }

    res.json(estructuraApi.toResponse());
  } catch (err) {
    console.error("Unexpected error:", err);
    estructuraApi.setEstado(
      500,
      "error",
      err.message || "An unexpected error occurred",
    );
    res.json(estructuraApi.toResponse());
  }
};

// Se corrigió para que use async/await y parámetros preparados safely
const finalizar = async (asignacion_id) => {
  try {
    if (!asignacion_id || asignacion_id === "null") return;

    let numero = 0;
    const Documentos = await pool.query(
      `
            SELECT documentos_certificacion.estado
            FROM documentos_certificacion
            WHERE documentos_certificacion.asignacion_id = $1
        `,
      [asignacion_id],
    );

    for (let i = 0; i < Documentos.rows.length; i++) {
      const element = Documentos.rows[i];
      if (element.estado == "Aprobado") {
        numero++;
        if (numero === 3) {
          const cambiarEstado = await Asignacion.findOne({
            where: { id_asignacion: asignacion_id },
          });
          if (cambiarEstado) {
            cambiarEstado.estado_fase_id = 4;
            await cambiarEstado.save();
            console.log(
              `[Sistema] Asignación ${asignacion_id} promovida exitosamente a fase 4.`,
            );
          }
          break;
        }
      }
    }
  } catch (error) {
    console.error("Error en proceso interno finalizar():", error);
  }
};
