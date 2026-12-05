// @ts-check

export default {
  translation: {
    appName: 'Gestor de Tareas',
    validation: {
      required: 'No debe estar vacío',
      users: {
        emailTaken: 'Este correo electrónico ya está registrado',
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
        email: 'Correo electrónico',
        password: 'Contraseña',
        createdAt: 'Fecha de creación',
        new: {
          submit: 'Guardar',
          signUp: 'Registrarse',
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
