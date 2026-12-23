import { configureStore } from "@reduxjs/toolkit";
import contactReducer from "./contactSlice.js";

export const store = configureStore({
  reducer: {
    contact: contactReducer
  }
});
