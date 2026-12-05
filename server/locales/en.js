// @ts-check

export default {
  translation: {
    appName: 'Task Manager',
    validation: {
      required: 'Must not be empty',
      users: {
        emailTaken: 'This email is already registered',
        emailFormat: 'Must be a valid email',
        passwordLength: 'Must be at least 3 characters',
      },
      tasks: {
        executorMissing: 'The selected user does not exist',
        labelsMissing: 'Some of the selected labels do not exist',
      },
    },
    flash: {
      session: {
        create: {
          success: 'You are logged in',
          error: 'Wrong email or password',
        },
        delete: {
          success: 'You are logged out',
        },
      },
      users: {
        create: {
          error: 'Failed to register',
          success: 'User registered successfully',
        },
        update: {
          error: 'Failed to update user',
          success: 'User updated successfully',
        },
        delete: {
          error: 'Failed to delete user',
          success: 'User deleted successfully',
        },
        forbidden: 'You cannot edit or delete another user',
      },
      statuses: {
        create: {
          error: 'Failed to create status',
          success: 'Status created successfully',
        },
        update: {
          error: 'Failed to update status',
          success: 'Status updated successfully',
        },
        delete: {
          error: 'Failed to delete status',
          success: 'Status deleted successfully',
        },
      },
      tasks: {
        create: {
          error: 'Failed to create task',
          success: 'Task created successfully',
        },
        update: {
          error: 'Failed to update task',
          success: 'Task updated successfully',
        },
        delete: {
          success: 'Task deleted successfully',
          forbidden: 'Only the author can delete this task',
        },
      },
      labels: {
        create: {
          error: 'Failed to create label',
          success: 'Label created successfully',
        },
        update: {
          error: 'Failed to update label',
          success: 'Label updated successfully',
        },
        delete: {
          error: 'Failed to delete label',
          success: 'Label deleted successfully',
        },
      },
      authError: 'Access denied! Please login',
    },
    layouts: {
      application: {
        users: 'Users',
        statuses: 'Statuses',
        tasks: 'Tasks',
        labels: 'Labels',
        signIn: 'Login',
        signUp: 'Register',
        signOut: 'Logout',
      },
    },
    views: {
      session: {
        new: {
          signIn: 'Login',
          email: 'Email',
          password: 'Password',
          submit: 'Login',
        },
      },
      users: {
        index: {
          title: 'Users',
        },
        id: 'ID',
        fullName: 'Full name',
        firstName: 'First name',
        lastName: 'Last name',
        email: 'Email',
        password: 'Password',
        createdAt: 'Created at',
        actions: 'Actions',
        editLink: 'Edit',
        deleteButton: 'Delete',
        new: {
          submit: 'Register',
          signUp: 'Register',
        },
        edit: {
          title: 'Edit user',
          submit: 'Update',
        },
      },
      statuses: {
        index: {
          title: 'Statuses',
        },
        id: 'ID',
        name: 'Name',
        createdAt: 'Created at',
        actions: 'Actions',
        newLink: 'Create status',
        editLink: 'Edit',
        deleteButton: 'Delete',
        new: {
          title: 'Create status',
          submit: 'Create',
        },
        edit: {
          title: 'Edit status',
          submit: 'Update',
        },
      },
      tasks: {
        index: {
          title: 'Tasks',
        },
        id: 'ID',
        name: 'Name',
        description: 'Description',
        status: 'Status',
        creator: 'Author',
        executor: 'Executor',
        labels: 'Labels',
        createdAt: 'Created at',
        actions: 'Actions',
        newLink: 'Create task',
        filter: {
          status: 'Status',
          executor: 'Executor',
          label: 'Label',
          isCreatorUser: 'Only my tasks',
          submit: 'Show',
        },
        editLink: 'Edit',
        deleteButton: 'Delete',
        new: {
          title: 'Create task',
          submit: 'Create',
        },
        edit: {
          title: 'Edit task',
          submit: 'Update',
        },
      },
      labels: {
        index: {
          title: 'Labels',
        },
        id: 'ID',
        name: 'Name',
        createdAt: 'Created at',
        actions: 'Actions',
        newLink: 'Create label',
        editLink: 'Edit',
        deleteButton: 'Delete',
        new: {
          title: 'Create label',
          submit: 'Create',
        },
        edit: {
          title: 'Edit label',
          submit: 'Update',
        },
      },
      welcome: {
        index: {
          hello: 'Hello!',
          description: 'Online programming school',
          more: 'Learn more',
        },
      },
    },
  },
};
