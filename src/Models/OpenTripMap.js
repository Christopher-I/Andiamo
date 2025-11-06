import Place, { Place_Source } from "./Place";

export default class OpenTripMapPlaces {
  constructor() {
    this.places = [];
  }

  searchPlaces = (bbox, limit, types, rate, name, callback) => {
    //const callback = this.getDetails;
    var params = {
      lon_min: bbox.lon_min,
      lon_max: bbox.lon_max,
      lat_min: bbox.lat_min,
      lat_max: bbox.lat_max,
      limit: limit,
      //types: types,
      //rate: rate,
      //format: "json",
      apikey: "5ae2e3f221c38a28845f05b6073aa49cdd9f2e356922f165a2e3f99c",
    };
    if (name != null) params.name = name;
    if (types != "") params.types = types;

    //console.log(params);
    var url = `https://andiamotravelapp.com/api/wikidata_category_search.php?rate=${rate}`;
    //var url = "https://api.opentripmap.com/0.1/en/places/bbox?";
    Object.keys(params).forEach(function (key) {
      url += "&" + key + "=" + params[key];
    });
    //console.log("searchPlaces", url);
    fetch(url)
      .then(function (response) {
        return response.json();
      })
      .then(function (response) {
        //console.log("response", JSON.stringify(response.features));
        callback(response.features);
      })
      .catch(function (error) {
        //console.log(error);
        callback(null);
      });
  };

  _last = 0;
  _index = 0;
  _places = [];
  _results = [];
  _callback = null;

  getDetails = (places, callback) => {
    this._places = places;
    this._last = places.length - 1;
    this._callback = callback;
    this._index = 0;
    this._results = [];
    if (places.length == 0) callback(this._results);
    this.getOneDetails(this.getDetailsCallback);
    // for (let i = 0; i < places.length; i++) {
    //   setTimeout(() => {
    //     this.getOneDetails(_places, places, callback, i, this._last, getDetailsCallback);
    //   }, i * 200);
    // }
  };

  getDetailsCallback = (place, details) => {
    //console.log("getDetailsCallback", this._index, this._last);
    if (details != null) {
      let new_place = this.parsePlace(place, details, this._results);
      this._results.push(new_place);
    }
    this._index += 1;
    if (this._index >= this._last) {
      this._callback(this._results);
      //console.log(this._results);
      return;
    }
    setTimeout(() => {
      this.getOneDetails(this.getDetailsCallback);
    }, 100);
  };

  getOneDetails = (callback) => {
    const place = this._places[this._index];
    if (typeof place.properties == "undefined") callback(place, null);
    var url = `https://andiamotravelapp.com/api/wikidata_category_details.php?xid=${place.properties.xid}&apikey=5ae2e3f221c38a28845f05b6073aa49cdd9f2e356922f165a2e3f99c`;
    //const url = `https://api.opentripmap.com/0.1/en/places/xid/${place.properties.xid}?apikey=5ae2e3f221c38a28845f05b6073aa49cdd9f2e356922f165a2e3f99c`;
    //console.log("getDetails", url);
    fetch(url)
      .then(function (response) {
        return response.json();
      })
      .then(function (response) {
        callback(place, response);
      })
      .catch(function (error) {
        //console.log(error);
        callback(place, null);
      });
  };

  //   getOneDetails = (_places, places, callback, index, last) => {
  //     var url = `https://api.opentripmap.com/0.1/en/places/xid/${places[i].properties.xid}?apikey=5ae2e3f221c38a28845f05b6073aa49cdd9f2e356922f165a2e3f99c`;
  //console.log("getDetails", index, last, url);
  //     const call = this.parsePlace;
  //     fetch(url)
  //       .then(function (response) {
  //         return response.json();
  //       })
  //       .then(function (response) {
  //         let new_place = call(places[i], response);
  //         _places.push(new_place);
  //         if (index == last) {
  //console.log("_places", _places)
  //           callback(_places);
  //         }
  //       })
  //       .catch(function (error) {
  //console.log(error);
  //         if (index == last - 1) callback(_places);
  //       });
  //   };

  parsePlace = (place, details, results) => {
    //console.log("details", details);
    let new_place = new Place();
    new_place.createIDFromPlacesArray(results);
    if (typeof details.name != "undefined") new_place.Name = details.name;
    if (typeof details.wikipedia_extracts == "undefined") console.log("details.wikipedia_extracts.html", details);
    else {
      if (typeof details.wikipedia_extracts.html != "undefined") new_place.Info = details.wikipedia_extracts.html;
    }

    if (typeof details.point == "undefined") console.log("details.point.lat", details);
    else {
      new_place.Lat = parseFloat(details.point.lat);
      new_place.Longi = parseFloat(details.point.lon);
    }
    if (!typeof details.address.pedestrian === "undefined") {
      new_place.Address = details.address.pedestrian;
    }
    if (typeof details.address.city != "undefined") new_place.City = details.address.city;
    if (typeof details.address.state != "undefined") new_place.State = details.address.state;
    if (typeof details.address.country != "undefined") new_place.Country = details.address.country;
    new_place.Phone = "";
    new_place.Email = "";
    if (typeof place.properties == "undefined") console.log("place.properties", place);
    else {
      new_place.Rating = place.properties.rate;
      //new_place.Category = place.properties.kinds; //.replace(/,/g, "|");
    }
    new_place.Category = [];

    // if (typeof details.url != "undefined") {
    //   if (details.url.includes(";")) {
    //     const urls = details.url.split(";");
    //     new_place.URL = urls[0];
    //   } else new_place.URL = details.url;
    // }
    if (typeof details.wikipedia != "undefined") new_place.Hlink = `wikipedia|${details.wikipedia}`;
    if (typeof details.voyage != "undefined")
      new_place.Hlink =
        new_place.Hlink == "" ? `wikivoyage|${details.voyage}` : (new_place.Hlink += `;wikivoyage|${details.voyage}`);
    new_place.Group = [];
    //if (typeof details.address.suburb != "undefined") new_place.Group = details.address.suburb;
    if (typeof details.preview.source != "undefined") new_place.Photo = details.preview.source;
    if (typeof details.preview.source != "undefined") new_place.Photo_m = details.preview.source;
    new_place.PType = "Icon";
    new_place.Points = null;
    new_place.Source = Place_Source.OPENTRIPMAP;
    return new_place;
  };

  parsePlaceWODetails = (place) => {
    console.log("parsePlaceWODetails", place);
    let new_place = new Place();
    new_place.createIDFromPlacesArray([]);
    if (typeof place.properties.name != "undefined") new_place.Name = place.properties.name;
    if (typeof place.geometry.coordinates != "undefined") {
      new_place.Lat = parseFloat(place.geometry.coordinates[1]);
      new_place.Longi = parseFloat(place.geometry.coordinates[0]);
    }
    if (typeof place.properties.rate != "undefined") new_place.Rating = place.properties.rate;
    if (typeof place.properties.xid != "undefined") new_place.xid = place.properties.xid;
    if (typeof place.properties.wikidata != "undefined") new_place.wikidata = place.properties.wikidata;
    new_place.Category = [];
    new_place.Group = [];
    new_place.PType = "Icon";
    new_place.Points = null;
    new_place.Source = Place_Source.OPENTRIPMAP;
    return new_place;
  };

  moveToGuide = (guide, place) => {
    guide.places.addPlace(place);
  };
}
