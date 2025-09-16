import { createSlice } from "@reduxjs/toolkit";

function getStoredTheme() {
  try {
    const data = JSON.parse(localStorage.getItem("theme"));
    return data || { primaryColor: "", backgroundColor: "" };
  } catch {
    return { primaryColor: "", backgroundColor: "" };
  }
}

const initialState = {
    themeModalIsOpen: false, editProfileModalOpen: false,
    editPostModalOpen: false, editPostId: "", theme: getStoredTheme(),
}

const uiSlice = createSlice({
    name: "ui",
    initialState,
    reducers: {
        openThemeModal: state => {
            state.themeModalIsOpen = true
        },
        closeThemeModal: state => {
            state.themeModalIsOpen = false;
        },
        changeTheme: (state, action) => {
            state.theme = action.payload;
        },
        openEditProfileModal: state => {
            state.editProfileModalOpen = true;
        },
        closeEditProfileModal: state => {
            state.editProfileModalOpen = false;
        },
        openEditPostModal: (state, action) => {
            state.editPostModalOpen = true;
            state.editPostId = action.payload;
        },
        closeEditPostModal: state => {
            state.editPostModalOpen = false;
        },
    }
})

export const uiSliceActions = uiSlice.actions;

export default uiSlice;