import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  to: { // Para notificaciones a usuarios administradores/staff
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
 
  from: { // El usuario que originó la notificación
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    
  }, 

  title: {
    type: String,
    
  },
  type: {
    type: String,
    required: true,
    
  },
  body: {
    type: String,
    required: true,
  },
  link: { // Enlace opcional a un recurso (ej. /prestamos/:id)
    type: String,
  },
  read: {
    type: Boolean,
    default: false,
  },
  data: {
    type: Object,
  },
  
}, {
  toObject: {
    virtuals: true, // incluye virtuals si tienes definidos
    versionKey: false, // elimina __v
    transform: (doc, ret) => {
      delete ret.password; // oculta la contraseña
      ret.id = ret._id;     // opcional: renombra _id a id
      delete ret._id;
      return ret;
    }
  },
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Índices para mejorar el rendimiento de las consultas
notificationSchema.index({ to_user: 1, read: 1, created_at: -1 });
notificationSchema.index({ to_client: 1, read: 1, created_at: -1 });
notificationSchema.index({ from_user: 1, read: 1, created_at: -1 });
notificationSchema.index({ from_client: 1, read: 1, created_at: -1 });


const Notification = mongoose.model('Notification', notificationSchema);

export default Notification; 