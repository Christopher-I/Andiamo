import Guide from "./Guide";
import LocalStorage from "../dataBase/LocalStorage";

export default class GuideLocal {
  constructor(guide_data, guide_info, user_info, owner_info) {
    this.guide_data = guide_data;
    this.guide_info = guide_info;
    this.user_info = user_info;
    this.owner_info = owner_info;
  }
  store_guide = (guide) => {
    LocalStorage.storeData("Andiamo_Guides", guide);
  };
  retrieve_guide = () => {
    const data = LocalStorage.getData("Andiamo_Guides");
    if (data != null) return data[0];
  };
}
