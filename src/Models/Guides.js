import Guide from "./Guide";

export default class GuidesList {
  constructor() {
    this.list = [];
  }
  get_guide_json(guide_id) {
    const index = this.list.findIndex((x) => x.guide_id == guide_id);
    //console.log(index);
    if (index == -1) return "";
    //console.log("get_guide_json", this.list[index].guide_json);
    return this.list[index].guide_json;
  }

  create_guide_from_json(guide_id) {
    const guide_json = this.get_guide_json(guide_id);
    let GuideObj = new Guide(guide_id);
    var guide_obj = JSON.parse(guide_json);
    const decoded = GuideObj.decodeGuideFb(guide_obj, null);
    if (decoded == true) {
      GuideObj.schedule.getPlaces_InSchedule();
      this.props.onDownloadGuideFb(guide_id, GuideObj.attributes, GuideObj, GuideObj.attributes);
    } else {
      //console.log("decode failed");
    }
    return guide_obj;
  }

  addGuide(guide_id, attributes, guide_json) {
    const index = this.list.findIndex((x) => x.guide_id == guide_id);
    if (index != -1) this.deleteGuide(guide_id);
    const guidesMeta = new GuideMetadata(guide_id, attributes, guide_json);
    this.list.push(guidesMeta);
  }

  updateGuide(guide) {
    const index = this.list.findIndex((x) => x.guide_id == guide.attributes.guide_id);
    //console.log("updateGuide", guide.attributes.guide_id, index);
    if (index == -1) return; //this.deleteGuide(guide.guide_id);
    this.list[index].guide_json = JSON.stringify(guide);
    this.list[index].attributes = guide.attribute;
    //console.log("updateGuide", this.list[index].guide_json);

    //const guidesMeta = new GuideMetadata(guide.attribute.guide_id, guide.attributes, JSON.stringify(guide));
    //this.list.push(guidesMeta);
  }

  deleteGuide(guide_id) {
    const index = this.list.findIndex((x) => x.guide_id == guide_id);
    if (index != -1) this.list.splice(index, 1);
  }

  get_guides_list() {
    let _GuidesToDisplay = [];
    for (let i = 0; i < this.list.length; i++) {
      var attr = this.list[i].attributes;
      _GuidesToDisplay.push({
        id: this.list[i].guide_id.toString(),
        attributes: attr,
      });
    }
    //console.log(_GuidesToDisplay);
    return _GuidesToDisplay;
  }
}

class GuideMetadata {
  constructor(guide_id, attributes, guide_json) {
    this.guide_id = guide_id;
    this.attributes = attributes;
    this.guide_json = guide_json;
  }
}
