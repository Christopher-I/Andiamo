// import storage from "redux-persist/lib/storage";
// import { createStore, applyMiddleware } from "redux";
// import { persistStore, persistReducer } from "redux-persist";
// import rootReducer from "./Index";
// import ReduxThunk from "redux-thunk";
// const persistConfig = {
//   key: "root",
//   storage: storage,
//   whitelist: ["Reducer"],
// };
// const persistedReducer = persistReducer(persistConfig, rootReducer);
// const store = createStore(persistedReducer, applyMiddleware(ReduxThunk));
// let persistor = persistStore(store);
// export { store, persistor };

import { createStore, configureStore } from "redux";
import rootReducer from "./Index";
const store = createStore(rootReducer);
// const store = configureStore({
//   reducer: {
//     //todos: todosReducer,
//     filters: rootReducer,
//   },
// });
export { store };
