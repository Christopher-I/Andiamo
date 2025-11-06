// // if (typeof String.prototype.startsWith != 'function') {
// //     String.prototype.startsWith = function (str) {
// //         return this.indexOf(str) == 0;
// //     };
// // }
// // if (typeof String.prototype.endsWith != 'function') {
// //     String.prototype.endsWith = function (str) {
// //         return this.splice(-str.length) == str;
// //     };
// // }
// function main(guide_id) {
//   testAppCache();
//   window.first_time = true;
//   $.support.cors = true;
//   nokia.mh5.platform.hideAddressBar();
//   init();
//   window.guide_id = guide_id;
//   window.guide_obj = new guide(guide_id);
//   guide_obj.map_control = new map_nokia();
//   if (guide_obj.cache_data == true) {
//     var guideString = guide_obj.getLocalGuide();
//     if (guideString) getGuide_callBack(guideString);
//     else guide_obj.downloadGuide();
//   } else guide_obj.downloadGuide();
// }

// function testAppCache() {
//   window.webappCache = window.applicationCache;
//   switch (webappCache.status) {
//     case 0:
//       //console.log("Cache status: Uncached");
//       break;
//     case 1:
//       //console.log("Cache status: Idle");
//       break;
//     case 2:
//       //console.log("Cache status: Checking");
//       break;
//     case 3:
//       //console.log("Cache status: Downloading");
//       break;
//     case 4:
//       //console.log("Cache status: Updateready");
//       break;
//     case 5:
//       //console.log("Cache status: Obsolete");
//       break;
//   }
//   //window.addEventListener("load", loaded, false);
//   webappCache.addEventListener("updateready", updateCache, false);
//   webappCache.addEventListener("error", errorCache, false);
// }

// function updateCache() {
//   webappCache.swapCache();
//   //console.log("Cache has been updated due to a change found in the manifest");
// }

// function errorCache() {
//   //console.log("You're either offline or something has gone horribly wrong.");
// }
// function getGuide_callBack(guideString) {
//   window.init_schedule = true;
//   window.init_categories = true;
//   window.init_groups = true;
//   window.init_places = true;
//   window.init_map = false;
//   if (guideString != null) {
//     guide_obj.map_control.init();
//     guide_obj.decodeGuide(guideString);
//     //        $(document).delegate('#schedule_p', 'pageshow', function () {
//     //            if(init_schedule==true){
//     guide_obj.schedule.getPlaces_InSchedule();
//     //guide_obj.schedule.getPlaces_InSchedule();
//     guide_obj.schedule.display_Events();
//     //            }
//     //            init_schedule=false;
//     //        });
//     $(document).delegate("#categories_p", "pageshow", function () {
//       if (init_categories == true) {
//         init_categories = false;
//         guide_obj.places.get_all_categories();
//         guide_obj.places.show_categories();
//       }
//     });
//     $(document).delegate("#groups_p", "pageshow", function () {
//       if (init_groups == true) {
//         init_groups = false;
//         guide_obj.places.get_all_groups();
//         guide_obj.places.show_groups();
//       }
//     });

//     //guide_obj.schedule.show_datefilter();
//     //get_observable();
//     $(document).delegate("#nokia_map_p", "pageshow", function () {
//       if (init_map == true) {
//         init_map = false;
//         guide_obj.map_control.init();
//         //setTimeout("guide_obj.map_control.CenterZoomMap()", 950);
//         //guide_obj.map_control.CenterZoomMap();
//       }
//       guide_obj.map_control.showPois(guide_obj.places.all_places);
//       guide_obj.map_control.SetPoiImages(guide_obj.places.all_places);
//       guide_obj.map_control.draw_crosshairs();
//     });
//     $(document).delegate("#places_p", "pageshow", function () {
//       if (init_map == true) {
//         init_map = false;
//         guide_obj.map_control.init();
//       }
//       if (guide_obj.places.subgroup == false) {
//         guide_obj.places.Sort_Places();
//       }
//       guide_obj.places.update_placesList();
//       //guide_obj.places.subgroup=false;
//       //guide_obj.places.display_places(); //testing bindings
//     });
//     $(document).delegate("#nearby_p", "pageshow", function () {
//       if (init_map == true) {
//         init_map = false;
//         guide_obj.map_control.init();
//       }
//     });
//     $(document).delegate("#html_p", "pageshow", function () {
//       if (init_map == true) {
//         init_map = false;
//         guide_obj.map_control.init();
//       }
//     });
//     init_directions();
//     $(document).delegate("#event_p", "pageshow", function () {
//       update_event();
//     });
//     $(document).delegate("#schedule_p", "pageshow", function () {
//       if (guide_obj.schedule.subgroup == true) {
//         guide_obj.schedule.subgroup = false;
//         return;
//       }
//       guide_obj.schedule.display_Events();
//     });
//     $(document).delegate("#schedule_menu_p", "pageshow", function () {
//       update_schedule_menu();
//     });
//     //        $( "#nokia_map_popup" ).popup({
//     //
//     //            afteropen: function( event, ui ) {
//     //                if(window.map==null)
//     //                    return;
//     //                if(window.map.tracking = true)
//     //                    $("#Tracking_state").attr("checked", true);
//     //                else
//     //                    $("#Tracking_state").attr("checked", false);
//     //                $("#Tracking_state").checkboxradio("refresh");
//     //            }
//     //        });

//     $(document).delegate("#show_categories_p", "pageshow", function () {
//       show_categories();
//     });
//     $(document).delegate("#show_groups_p", "pageshow", function () {
//       show_groups();
//     });
//     $(document).delegate("#menu_p", "pageshow", function () {
//       if (guide_obj.mi_km == "mi") $("#mi_km_state").attr("checked", true);
//       else $("#mi_km_state").attr("checked", false);
//       $("#mi_km_state").checkboxradio("refresh");
//       if (guide_obj.md_dm == "md") $("#md_dm_state").attr("checked", true);
//       else $("#md_dm_state").attr("checked", false);
//       $("#md_dm_state").checkboxradio("refresh");
//       if (guide_obj.cache_data == true) $("#cache_data_flag").attr("checked", true);
//       else $("#cache_data_flag").attr("checked", false);
//       $("#cache_data_flag").checkboxradio("refresh");
//     });

//     $(document).delegate("#map_bing_p", "pagehide", function () {
//       $("#map_bing").gmap("destroy");
//       $("#map_bing").html("");
//       $("#map_bing").trigger("create");
//       bing_init = false;
//     });
//     setTimeout("goToFirstPage()", 2000);

//     //        $(document).delegate('#map_p', 'pageshow', function () {
//     //                $('#map_p').width($(window).width());
//     //                $('#map_p').height($(window).height());
//     //                $('#map').width($(window).width() - 50);
//     //                $('#map').height($(window).height() - 50);
//     //        });
//     //        $(document).delegate('#map_p', 'pagehide', function () {
//     //            $('#map').gmap3({
//     //                action: 'destroy'
//     //            });
//     //            $('#map').html('');
//     //            $('#map').trigger("create");
//     //        });
//   }
// }
