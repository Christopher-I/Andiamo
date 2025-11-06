import { html_entity_decode } from "../Common/Common_d";

export default class GuideDocument {
  constructor(guideString, documentStart, scheduleStart, documentTag) {
    this.DocumentHTML = "";
    this.html_history = new Array();
    this._documentOBJ = null;
    this.html_history = new Array();
    if (documentStart == -1) this._documentOBJ = null;
    else {
      //console.log("GuideDocument");
      this.DocumentHTML = html_entity_decode(
        guideString.substring(documentStart + documentTag.length, scheduleStart - 1)
      );
      this.DocumentHTML = this.DocumentHTML.replace(/href="urllink:/gi, 'target="_blank" href="');
      this._documentOBJ = this.DocumentHTML;
    }
    //console.log(this.DocumentHTML);
  }
  getguide_Document() {
    return this._documentOBJ;
  }
  setguide_Document(documentOBJ) {
    this._documentOBJ = document;
  }
}
