// @ts-check

export default {
  translation: {
    appName: 'Gestor de Tareas',
    validation: {
      required: 'No debe estar vacío',
      users: {
        emailTaken: 'Este correo electrónico ya está registrado',
        emailFormat: 'Debe ser un correo electrónico válido',
        passwordLength: 'No menos de 3 caracteres',
      },
    },
    flash: {
      session: {
        create: {
          success: 'Has iniciado sesión',
          error: 'Correo electrónico o contraseña incorrectos',
        },
        delete: {
          success: 'Has cerrado sesión',
        },
      },
      users: {
        create: {
          error: 'No se pudo registrar el usuario',
          success: 'Usuario registrado con éxito',
        },
        update: {
          error: 'No se pudo actualizar el usuario',
          success: 'Usuario actualizado con éxito',
        },
        delete: {
          error: 'No se pudo eliminar el usuario',
          success: 'Usuario eliminado con éxito',
        },
        forbidden: 'No puedes editar o eliminar a otro usuario',
      },
      authError: '¡Acceso denegado! Por favor, inicia sesión.',
    },
    layouts: {
      application: {
        users: 'Usuarios',
        signIn: 'Iniciar sesión',
        signUp: 'Registrarse',
        signOut: 'Cerrar sesión',
      },
    },
    views: {
      session: {
        new: {
          signIn: 'Iniciar sesión',
          email: 'Correo electrónico',
          password: 'Contraseña',
          submit: 'Entrar',
        },
      },
      users: {
        id: 'ID',
        fullName: 'Nombre completo',
        firstName: 'Nombre',
        lastName: 'Apellido',
        email: 'Correo electrónico',
        password: 'Contraseña',
        createdAt: 'Fecha de creación',
        actions: 'Acciones',
        editLink: 'Actualizar',
        deleteButton: 'Eliminar',
        new: {
          submit: 'Guardar',
          signUp: 'Registrarse',
        },
        edit: {
          title: 'Editar usuario',
          submit: 'Actualizar',
        },
      },
      welcome: {
        index: {
          hello: '¡Hola desde Códica!',
          description: 'Cursos prácticos de programación',
          more: 'Saber más',
        },
      },
    },
  },
};
