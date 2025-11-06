export default class MapIcon {
  constructor(iconList, name) {
    this.id = "0";
    this.name = name;
    this.url = null;
    if (iconList != null) {
      let i = 0;
      let id = i.toString();
      while (iconList.findIndex((c) => c.id == id) != -1) {
        i++;
        id = i.toString();
      }
      this.id = id;
    }
  }
}
