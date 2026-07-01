const router = require('express').Router();

const networksController = require('../controller/Redes/networksController');
const areasController = require('../controller/Redes/areaController');
const usersControllers = require('../controller/usuarios/UsersContoller');
const loginController = require('../controller/Auth.controller/loginController');
const AuntenticToken = require('../middleware/authenticationJWT');
const programaController = require('../controller/Redes/programaController');
const AprendizController = require('../controller/Aprendices/Aprendiz.controller');
const eProductivaController = require('../controller/Aprendices/RegistroEtapaProductiva.controller');
const documentosController = require('../controller/Documentos/documentosController');
const importExcel = require('../controller/Aprendices/ImportAprendizREP.controller');
const controllerUplodImg = require('../controller/Upload/imgController');
const seguimiento = require('../controller/Seguimiento/Seguimiento.controller');
const assignmentsController = require('../controller/Asignacion/asignacionControler');
const item_modules_controller = require('../controller/item-modulos/item-modulos-permisos.controller');
const item_modules_navBar_controller = require('../controller/item-modulos/item-modules-navbar.controller');
const multer = require('../libs/multer');
const loginControllerAprendiz = require('../controller/Auth.controller/loginAprendiz.controller');
const requisitos_cert_controller = require('../controller/Requisitos_Certificacion/Requisitos.controller');
const documentos_cert_controller = require('../controller/Documento_Certificacion/Documentos_Cert.controller');
const fasesController = require('../controller/EstadoFase/faseController');
const controllerItemMOdules = require('../controller/item-modulos/getphather');
const notificacionController = require('../controller/Notificaciones/notificacionController');
const bitacoraController = require('../controller/Bitacoras/bitacorasController');
const emailCOntroller = require('../controller/Emails/emails.controller');
const municipiosController = require('../controller/municpios.controller/municipios');
const centroFormacionController = require('../controller/CentroFormacion/centroFormacionController');
const ciudadController = require('../controller/Ciudad/ciudadController');
const departamentoController = require('../controller/Departamento/departamentoController');
const plantillaAprendizController = require('../controller/Excels/Plantilla_Aprendiz_controller');
const authController = require('../controller/Auth.controller/token');
const validateRole = require("../middleware/validateRole");

const { envioEmail } = require('../controller/Mensaje/mensaje.controller');

const { check } = require('express-validator');
const { validateFields } = require('../middleware/validate-fields');


// ======================================================
// VALIDAR TOKEN
// ======================================================

router.get(
  '/validateToken',
  authController.verifyToken,
  (req, res) => {
    res.status(200).json({
      valid: true,
      user: req.userData
    });
  }
);


// ======================================================
// MENSAJES
// ======================================================

router.post(
  '/mensaje',
  [
    check('asunto', 'El asunto es requerido').not().isEmpty(),
    check('mensaje', 'El mensaje es requerido').not().isEmpty(),
    check('email', 'El correo es requerido').not().isEmpty(),
    check('email', 'El correo no es valido').isEmail(),
    validateFields
  ],
  envioEmail
);


// ======================================================
// REDES
// ======================================================

router.get('/seenetworks', AuntenticToken, networksController.seeNetworks);
router.get('/seenetwork/:id_red_conocimiento', AuntenticToken, networksController.seeNetwork);


// ======================================================
// AREAS
// ======================================================

router.get('/seeareas', AuntenticToken, areasController.seeAreas);
router.get('/seearea/:id_area', AuntenticToken, areasController.seeArea);


// ======================================================
// PROGRAMAS
// ======================================================

router.get('/programs', AuntenticToken, programaController.getProgramaFormacion);
router.get('/programs/:id', AuntenticToken, programaController.getByIdProgramaFormacion);
router.get('/red/:id/programs', AuntenticToken, programaController.getAreawithPrograms);


// ======================================================
// APRENDIZ
// ======================================================

router.get('/aprendiz', AuntenticToken, AprendizController.getAprendices);
router.get('/getByIdAprendiz/:id', AuntenticToken, AprendizController.getByIdAprendiz);

router.post(
  '/importRegistro',
  AuntenticToken,
  importExcel.upload,
  importExcel.createDocument
);


// ======================================================
// APRENDIZ REP
// ======================================================

router.get('/aprendices', AuntenticToken, AprendizController.getRegistroCompleto);

router.post(
  '/aprendiz_REP',
  AuntenticToken,
  AprendizController.createAprendizWithREP
);

router.put(
  '/aprendiz_REP/:id',
  AuntenticToken,
  AprendizController.updateAprendizWithREP
);

router.delete(
  '/aprendiz_REP/:id',
  AuntenticToken,
  AprendizController.deleteAprendizWithREP
);

router.get('/Aprendiz/:id', AuntenticToken, AprendizController.getAprendizByIdNovedad);

router.get(
  '/aprendiz_REP/:id',
  AuntenticToken,
  AprendizController.getByIdAprendizWithREP
);

router.get(
  '/aprendizById/:id',
  AuntenticToken,
  AprendizController.getAprendizById
);


// ======================================================
// FICHAS
// ======================================================

router.get(
  '/AllFichas/:id_usuario',
  AuntenticToken,
  AprendizController.allFichasByIdUser
);

router.post(
  '/AllMysFichas/:id_usuario',
  AuntenticToken,
  AprendizController.misFichasAsignadas
);


// ======================================================
// ETAPA PRODUCTIVA
// ======================================================

router.get(
  '/etapaProductiva',
  AuntenticToken,
  eProductivaController.getRegistrosEtapa
);

router.post(
  '/etapaProductiva/:id',
  AuntenticToken,
  eProductivaController.createRegistroEtapa
);

router.delete(
  '/etapaProductiva/:id',
  AuntenticToken,
  eProductivaController.deleteRegistroAprendiz
);


// ======================================================
// SEGUIMIENTOS
// ======================================================

router.get(
  '/consultseguimientos/:id_asignacion',
  AuntenticToken,
  seguimiento.ConsultByIdSeguimiento
);

router.get(
  '/seguimiento',
  AuntenticToken,
  seguimiento.getSeguimiento
);

router.post(
  '/seguimiento',
  AuntenticToken,
  documentosController.upload,
  seguimiento.crearSegumientoBack
);

router.delete(
  '/seguimiento/:id',
  AuntenticToken,
  seguimiento.deleteSeguimiento
);

router.put(
  '/seguimiento/:id',
  AuntenticToken,
  seguimiento.updateSeguimiento
);

router.get(
  '/seguimiento/:id',
  AuntenticToken,
  seguimiento.getSeguiminetoById
);

router.get(
  '/verifyBitacoras/:id_asignacion',
  AuntenticToken,
  seguimiento.verifyBitacoras
);

router.post(
  '/verificoBitacorasTipo',
  AuntenticToken,
  seguimiento.verifyBitacoraTipo
);


// ======================================================
// DOCUMENTOS SEGUIMIENTO
// ======================================================

router.post(
  '/estadoDoc',
  AuntenticToken,
  seguimiento.EstadoDocumento
);

router.post(
  '/documentosSeguimiento',
  AuntenticToken,
  seguimiento.getDocumentos
);


// ======================================================
// USUARIOS
// ======================================================

router.get('/allusers', AuntenticToken, usersControllers.allUsers);

router.post(
  '/createUser',
  AuntenticToken,
  usersControllers.CreateUser
);

router.get(
  '/viewUser/:id_usuario',
  AuntenticToken,
  usersControllers.viewUser
);

router.put(
  '/updateUser/:id_usuario',
  AuntenticToken,
  usersControllers.UpdateUser
);

router.delete(
  '/deleteUser/:id_usuario',
  AuntenticToken,
  usersControllers.DeleteUser
);

router.post(
  '/filtrarUsers',
  AuntenticToken,
  usersControllers.filtrar
);

router.get(
  '/perfilAdmins',
  AuntenticToken,
  usersControllers.allAdminUsers
);

router.get('/users', AuntenticToken, usersControllers.Users);


// ======================================================
// LOGIN
// ======================================================

router.post('/login', loginController.LoginUser);

router.post(
  '/loginAprendiz',
  loginControllerAprendiz.LoginAprendiz
);

router.post(
  '/updatedPasswordUser/:id_usuario',
  AuntenticToken,
  loginController.updatePasswordUser
);

router.post(
  '/updatedPasswordAprendiz/:id_aprendiz',
  AuntenticToken,
  loginControllerAprendiz.updatePasswordAprendiz
);


// ======================================================
// DOCUMENTOS
// ======================================================

router.get('/seedocs', AuntenticToken, documentosController.seeDocuments);

router.get(
  '/seedoc/:id_documento',
  AuntenticToken,
  documentosController.seeDocument
);

router.post(
  '/uploadDocument',
  AuntenticToken,
  documentosController.upload,
  documentosController.createDocument
);

router.delete(
  '/deletedoc',
  AuntenticToken,
  documentosController.deleteDocument
);


// ======================================================
// IMAGENES
// ======================================================

router.route('/photo').post(
  AuntenticToken,
  multer.single('file'),
  controllerUplodImg.UploadDocument
);

router.delete(
  '/deleteImage/:id_photo',
  AuntenticToken,
  controllerUplodImg.deletephoto
);

router.post(
  '/oneImage',
  AuntenticToken,
  controllerUplodImg.servicesOneImage
);


// ======================================================
// ASIGNACIONES
// ======================================================

router.get(
  '/seeassignments',
  AuntenticToken,
  assignmentsController.seeAssignments
);

router.get(
  '/seeassignment/:id_asignacion',
  AuntenticToken,
  assignmentsController.seeAssignment
);

router.get(
  '/seemyassignment/:id_user',
  AuntenticToken,
  assignmentsController.seeMyAssignments
);

router.get(
  '/createassignment',
  AuntenticToken,
  assignmentsController.dataForform
);

router.post(
  '/storeassignment',
  AuntenticToken,
  assignmentsController.createAssignment
);

router.put(
  '/updateassignment/:id_asignacion',
  AuntenticToken,
  assignmentsController.updateAssignment
);

router.delete(
  '/deleteassignment/:id_asignacion',
  AuntenticToken,
  assignmentsController.deleteAssignment
);

router.get(
  '/seeAprendiz/:id',
  AuntenticToken,
  assignmentsController.seeAprendizById
);

router.get(
  '/verifyassignment/:aprendiz_id',
  AuntenticToken,
  assignmentsController.verifyAssignment
);

router.get(
  '/verifyAprendiz/:aprendiz_id',
  AuntenticToken,
  assignmentsController.verifyAprendiz
);

router.post(
  '/filtrarFecha',
  AuntenticToken,
  assignmentsController.filtrarFecha
);


// ======================================================
// NOVEDADES
// ======================================================

router.post(
  '/novedad/:id',
  AuntenticToken,
  assignmentsController.createNovedad
);

router.get(
  '/novedad',
  AuntenticToken,
  assignmentsController.getNovedades
);


// ======================================================
// ITEM MODULES
// ======================================================

router.delete(
  '/deleteModulePerfiles/:id_item_modulo_perfil',
  AuntenticToken,
  item_modules_controller.deleteItemModulePerfil
);

router.get(
  '/all_modules_perfiles',
  AuntenticToken,
  item_modules_controller.getAllModulePerfiles
);

router.get(
  '/modules-By-id/:id_item_modulo_perfil',
  AuntenticToken,
  item_modules_controller.getOneItemModulePerfil
);

router.post(
  '/createItemModules',
  AuntenticToken,
  item_modules_controller.createModulePerfil
);

router.get(
  '/allItemModeles',
  AuntenticToken,
  item_modules_controller.AsignarItems
);

router.get(
  '/itemModulesById/:id_item_modulo',
  AuntenticToken,
  item_modules_controller.ConsultItemModule
);

router.get(
  '/navModules/:id_user',
  AuntenticToken,
  item_modules_navBar_controller.searchChidren
);

router.get(
  '/itemModules/:id_perfil',
  AuntenticToken,
  controllerItemMOdules.getPhatherByID
);

router.get(
  '/allitemModules',
  AuntenticToken,
  controllerItemMOdules.getAllItemModule
);


// ======================================================
// REQUISITOS CERTIFICACION
// ======================================================

router.get(
  '/allRequisitos',
  AuntenticToken,
  requisitos_cert_controller.allRequisitos
);


// ======================================================
// DOCUMENTOS CERTIFICACION
// ======================================================

router.get(
  '/allDocumentosCert',
  AuntenticToken,
  documentos_cert_controller.allDocumentosCertificaciones
);

router.post(
  '/createDocCertificacion',
  AuntenticToken,
  documentosController.upload,
  documentos_cert_controller.createDocumentosCertificaciones
);

router.delete(
  '/deleteDocumentosCert/:id_documentos_cert',
  AuntenticToken,
  documentos_cert_controller.deleteDocumentosCertificaciones
);

router.post(
  '/estadoDocumentosCert/:id_documentos_cert',
  AuntenticToken,
  documentos_cert_controller.cambiarEstado
);

router.post(
  '/allDocumentosByRequisitos',
  AuntenticToken,
  documentos_cert_controller.getDocumentosByRequisito
);

router.get(
  '/allAprendicesPorCertificar',
  AuntenticToken,
  documentos_cert_controller.getAprendicesPorCertificar
);


// ======================================================
// BITACORAS
// ======================================================

router.get(
  '/consultSendEmail/:id_bitacora',
  AuntenticToken,
  bitacoraController.ConsultAprendizAnd
);

router.post(
  "/bitacora",
  AuntenticToken,
  validateRole(["2"]),
  documentosController.upload,
  bitacoraController.createBitacora,
);

router.post(
  '/listTipoBitacoras',
  AuntenticToken,
  bitacoraController.getBitacoras
);

router.post(
  '/cambiarEstado',
  AuntenticToken,
  bitacoraController.CambiarEstado
);


// ======================================================
// FASES
// ======================================================

router.get('/allFases', AuntenticToken, fasesController.AllFases);


// ======================================================
// NOTIFICACIONES
// ======================================================

router.get(
  '/notificaciones',
  AuntenticToken,
  notificacionController.allNotificaciones
);

router.get(
  '/misnotificaciones/:id_user',
  AuntenticToken,
  notificacionController.misNotificaciones
);

router.post(
  '/estadonotificacion',
  AuntenticToken,
  notificacionController.softdeleteNotificacion
);

router.post(
  '/createnotificacion',
  AuntenticToken,
  notificacionController.createNotification
);


// ======================================================
// PERFILES
// ======================================================

router.get(
  '/allPerfiles',
  AuntenticToken,
  item_modules_controller.allperfiles
);


// ======================================================
// SEGUIMIENTOS APROBADOS
// ======================================================

router.get(
  '/segAprobados/:id_asignacion',
  AuntenticToken,
  seguimiento.segAprobados
);


// ======================================================
// ESTADOS SEGUIMIENTO
// ======================================================

router.post(
  '/changeStatusSeg1',
  AuntenticToken,
  assignmentsController.estadosTipoSeguimiento1
);

router.post(
  '/changeStatusSeg2',
  AuntenticToken,
  assignmentsController.estadosTipoSeguimiento2
);

router.post(
  '/changeStatusSeg3',
  AuntenticToken,
  assignmentsController.estadosTipoSeguimiento3
);


// ======================================================
// EMAILS
// ======================================================

router.post(
  '/sendEmail/',
  AuntenticToken,
  emailCOntroller.SendEmailNotifications
);


// ======================================================
// MUNICIPIOS
// ======================================================

router.get(
  '/municipios',
  AuntenticToken,
  municipiosController.GetAllMunicipios
);


// ======================================================
// CENTROS FORMACION
// ======================================================

router.get(
  '/centroFormacion',
  AuntenticToken,
  centroFormacionController.getCentros
);

router.delete(
  '/centroFormacion/:id',
  AuntenticToken,
  centroFormacionController.deleteCentro
);

router.put(
  '/centroFormacion/:id',
  AuntenticToken,
  centroFormacionController.updateCentro
);

router.get(
  '/centroFormacion/:id',
  AuntenticToken,
  centroFormacionController.getCentroById
);

router.post(
  '/centroFormacion',
  AuntenticToken,
  centroFormacionController.crearCentro
);


// ======================================================
// CIUDAD
// ======================================================

router.get(
  '/ciudad',
  AuntenticToken,
  ciudadController.getCiudades
);

router.delete(
  '/ciudad/:id',
  AuntenticToken,
  ciudadController.deleteCiudad
);

router.put(
  '/ciudad/:id',
  AuntenticToken,
  ciudadController.updateCiudad
);

router.get(
  '/ciudad/:id',
  AuntenticToken,
  ciudadController.getCiudadById
);

router.post(
  '/ciudad',
  AuntenticToken,
  ciudadController.crearCiudad
);


// ======================================================
// DEPARTAMENTO
// ======================================================

router.get(
  '/departamento',
  AuntenticToken,
  departamentoController.getDepartamentos
);

router.delete(
  '/departamento/:id',
  AuntenticToken,
  departamentoController.deleteDepartamento
);

router.put(
  '/departamento/:id',
  AuntenticToken,
  departamentoController.updateDepartamento
);

router.get(
  '/departamento/:id',
  AuntenticToken,
  departamentoController.getDepartamentoById
);

router.post(
  '/departamento',
  AuntenticToken,
  departamentoController.crearDepartamento
);


// ======================================================
// PLANTILLA EXCEL
// ======================================================

router.get(
  '/plantillaAprendiz',
  AuntenticToken,
  plantillaAprendizController.generarPlantillaExcel
);


module.exports = router;