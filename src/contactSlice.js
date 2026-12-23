import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "drupal-coder-contact-draft";

const emptyValues = {
  name: "",
  phone: "",
  email: "",
  message: "",
  consent: false
};

function readSavedValues() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return { ...emptyValues };
    }

    const parsed = JSON.parse(saved);
    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      phone: typeof parsed.phone === "string" ? parsed.phone : "",
      email: typeof parsed.email === "string" ? parsed.email : "",
      message: typeof parsed.message === "string" ? parsed.message : "",
      consent: parsed.consent === true
    };
  } catch (error) {
    console.error("Не удалось восстановить черновик формы:", error);
    return { ...emptyValues };
  }
}

const contactSlice = createSlice({
  name: "contact",
  initialState: {
    values: readSavedValues(),
    requestStatus: "idle",
    requestError: "",
    storageWarning: ""
  },
  reducers: {
    fieldChanged(state, action) {
      const { name, value } = action.payload;
      state.values[name] = value;
      if (state.requestStatus === "error" || state.requestStatus === "success") {
        state.requestStatus = "idle";
        state.requestError = "";
      }
    },
    requestStarted(state) {
      state.requestStatus = "loading";
      state.requestError = "";
    },
    requestSucceeded(state) {
      state.requestStatus = "success";
      state.requestError = "";
      state.values = { ...emptyValues };
    },
    requestFailed(state, action) {
      state.requestStatus = "error";
      state.requestError = action.payload;
    },
    requestFeedbackCleared(state) {
      state.requestStatus = "idle";
      state.requestError = "";
    },
    storageWarningChanged(state, action) {
      state.storageWarning = action.payload;
    }
  }
});

export const {
  fieldChanged,
  requestStarted,
  requestSucceeded,
  requestFailed,
  requestFeedbackCleared,
  storageWarningChanged
} = contactSlice.actions;
export { STORAGE_KEY };
export default contactSlice.reducer;
