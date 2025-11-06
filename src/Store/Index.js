import { combineReducers } from "redux";
import guideReducer from "./Reducers/Reducers";

const rootReducer = combineReducers({
  theGuideReducer: guideReducer,
  //categories: CategoriesReducer,
});

export default rootReducer;
