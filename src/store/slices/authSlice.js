import { createSlice } from "@reduxjs/toolkit";

const adminAccount = {
  id: 1,
  name: "Administrator",
  email: "admin@mail.com",
  phone: "+62 852-2074-5756",
  nik: "3275110208980002",
  password: "QWRtaW4xMjMh",
  profileImage: "",
  role: "admin"
};

function encodePassword(password) {
  return btoa(unescape(encodeURIComponent(password)));
}

const officerAccount = {
  id: 2,
  name: "Officer",
  email: "officer@mail.com",
  phone: "",
  nik: "",
  password: "T2ZmaWNlcjEyMyE=",
  profileImage: "",
  role: "officer"
};

const initialUsers = [adminAccount, officerAccount];

export function migrateUsers(users = []) {
  const migratedUsers = Array.isArray(users) ? [...users] : [];

  initialUsers.forEach((account) => {
    const existingUser = migratedUsers.find(
      (user) => user.email?.toLowerCase() === account.email.toLowerCase()
    );

    if (!existingUser) {
      migratedUsers.push(account);
    }
  });

  return migratedUsers;
}

const authSlice = createSlice({
  name: "auth",
  initialState: {
    users: initialUsers,
    currentUser: null,
    justLoggedOut: false
  },
  reducers: {
    setUsers(state, action) {
      state.users = action.payload;
    },
    setCurrentUser(state, action) {
      state.currentUser = action.payload;
    },
    setJustLoggedOut(state, action) {
      state.justLoggedOut = action.payload;
    },
    resetJustLoggedOut(state) {
      state.justLoggedOut = false;
    }
  }
});

export const {
  setUsers,
  setCurrentUser,
  setJustLoggedOut,
  resetJustLoggedOut
} = authSlice.actions;

export function register(userData) {
  return (dispatch, getState) => {
    const { users } = getState().auth;

    const existingUser = users.find(
      (user) => user.email.toLowerCase() === userData.email.toLowerCase()
    );

    if (existingUser) {
      return { success: false, message: "Email is already registered." };
    }

    const newUser = {
      id: Date.now(),
      name: userData.name,
      email: userData.email,
      phone: userData.phone,
      nik: userData.nik,
      password: encodePassword(userData.password),
      profileImage: "",
      role: "user"
    };

    dispatch(setUsers([...users, newUser]));

    return { success: true, message: "Registration successful." };
  };
}

export function login(email, password) {
  return (dispatch, getState) => {
    const { users } = getState().auth;

    const encodedPassword = encodePassword(password);

    const user = users.find(
      (account) =>
        account.email.toLowerCase() === email.trim().toLowerCase() &&
        account.password === encodedPassword
    );

    if (!user) {
      return { success: false, message: "Invalid email or password." };
    }

    const safeUser = { ...user };
    delete safeUser.password;

    dispatch(setJustLoggedOut(false));
    dispatch(setCurrentUser(safeUser));

    return { success: true, user: safeUser };
  };
}

export function logout() {
  return (dispatch) => {
    dispatch(setJustLoggedOut(true));
    dispatch(setCurrentUser(null));
  };
}

export function updateProfile(profileData) {
  return (dispatch, getState) => {
    const { users, currentUser } = getState().auth;

    if (!currentUser) {
      return { success: false, message: "User is not logged in." };
    }

    const existingUser = users.find(
      (user) =>
        user.email.toLowerCase() === profileData.email.toLowerCase() &&
        user.id !== currentUser.id
    );

    if (existingUser) {
      return {
        success: false,
        message: "Email is already used by another account."
      };
    }

    const updatedUser = {
      ...currentUser,
      name: profileData.name,
      email: profileData.email,
      phone: profileData.phone,
      nik: profileData.nik,
      profileImage: profileData.profileImage ?? currentUser.profileImage ?? ""
    };

    const updatedUsers = users.map((user) =>
      user.id === currentUser.id
        ? { ...user, ...updatedUser }
        : user
    );

    dispatch(setUsers(updatedUsers));
    dispatch(setCurrentUser(updatedUser));

    return { success: true, message: "Profile updated successfully." };
  };
}

export function changePassword(currentPassword, newPassword) {
  return (dispatch, getState) => {
    const { users, currentUser } = getState().auth;

    if (!currentUser) {
      return { success: false, message: "User is not logged in." };
    }

    const user = users.find((user) => user.id === currentUser.id);

    if (!user || user.password !== encodePassword(currentPassword)) {
      return { success: false, message: "Current password is incorrect." };
    }

    if (currentPassword === newPassword) {
      return {
        success: false,
        message: "New password must be different from the current password."
      };
    }

    const updatedUsers = users.map((user) =>
      user.id === currentUser.id
        ? { ...user, password: encodePassword(newPassword) }
        : user
    );

    dispatch(setUsers(updatedUsers));

    return { success: true, message: "Password updated successfully." };
  };
}

export default authSlice.reducer;