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
      tasks: {
        executorMissing: 'El usuario seleccionado no existe',
        labelsMissing: 'Alguna de las etiquetas seleccionadas no existe',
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
      statuses: {
        create: {
          error: 'No se pudo crear el estado',
          success: 'Estado creado con éxito',
        },
        update: {
          error: 'No se pudo actualizar el estado',
          success: 'Estado actualizado con éxito',
        },
        delete: {
          error: 'No se pudo eliminar el estado',
          success: 'Estado eliminado con éxito',
        },
      },
      tasks: {
        create: {
          error: 'No se pudo crear la tarea',
          success: 'Tarea creada con éxito',
        },
        update: {
          error: 'No se pudo actualizar la tarea',
          success: 'Tarea actualizada con éxito',
        },
        delete: {
          success: 'Tarea eliminada con éxito',
          forbidden: 'Solo el autor puede eliminar esta tarea',
        },
      },
      labels: {
        create: {
          error: 'No se pudo crear la etiqueta',
          success: 'Etiqueta creada con éxito',
        },
        update: {
          error: 'No se pudo actualizar la etiqueta',
          success: 'Etiqueta actualizada con éxito',
        },
        delete: {
          error: 'No se pudo eliminar la etiqueta',
          success: 'Etiqueta eliminada con éxito',
        },
      },
      authError: '¡Acceso denegado! Por favor, inicia sesión.',
    },
    layouts: {
      application: {
        users: 'Usuarios',
        statuses: 'Estados',
        tasks: 'Tareas',
        labels: 'Etiquetas',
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
        index: {
          title: 'Usuarios',
        },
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
      statuses: {
        index: {
          title: 'Estados',
        },
        id: 'ID',
        name: 'Nombre',
        createdAt: 'Fecha de creación',
        actions: 'Acciones',
        newLink: 'Crear estado',
        editLink: 'Actualizar',
        deleteButton: 'Eliminar',
        new: {
          title: 'Crear estado',
          submit: 'Crear',
        },
        edit: {
          title: 'Editar estado',
          submit: 'Actualizar',
        },
      },
      tasks: {
        index: {
          title: 'Tareas',
        },
        id: 'ID',
        name: 'Nombre',
        description: 'Descripción',
        status: 'Estado',
        creator: 'Autor',
        executor: 'Ejecutor',
        labels: 'Etiquetas',
        createdAt: 'Fecha de creación',
        actions: 'Acciones',
        newLink: 'Crear tarea',
        filter: {
          status: 'Estado',
          executor: 'Ejecutor',
          label: 'Etiqueta',
          isCreatorUser: 'Solo mis tareas',
          submit: 'Mostrar',
        },
        editLink: 'Actualizar',
        deleteButton: 'Eliminar',
        new: {
          title: 'Crear tarea',
          submit: 'Crear',
        },
        edit: {
          title: 'Editar tarea',
          submit: 'Actualizar',
        },
      },
      labels: {
        index: {
          title: 'Etiquetas',
        },
        id: 'ID',
        name: 'Nombre',
        createdAt: 'Fecha de creación',
        actions: 'Acciones',
        newLink: 'Crear etiqueta',
        editLink: 'Actualizar',
        deleteButton: 'Eliminar',
        new: {
          title: 'Crear etiqueta',
          submit: 'Crear',
        },
        edit: {
          title: 'Editar etiqueta',
          submit: 'Actualizar',
        },
      },
      welcome: {
        index: {
          hello: '¡Hola!',
          description: 'Cursos prácticos de programación',
          more: 'Saber más',
        },
      },
    },
  },
};
