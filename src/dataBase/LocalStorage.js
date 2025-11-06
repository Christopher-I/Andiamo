// import AsyncStorage from "@react-native-async-storage/async-storage";
// export default class LocalStorage {
//   constructor() {}
//   init() {}

//   static storeData = async (key, value) => {
//     try {
//       const jsonValue = JSON.stringify(value);
//       await AsyncStorage.setItem(key, jsonValue);
//     } catch (e) {
//       //console.log("LocalStorage->storeData: Error", e);
//     }
//   };

//   static getData = async (key) => {
//     try {
//       const jsonValue = await AsyncStorage.getItem(key);
//       //console.log("JSON.parse(jsonValue)", JSON.parse(jsonValue));
//       return jsonValue != null ? JSON.parse(jsonValue) : null;
//     } catch (e) {
//       //console.log("LocalStorage->storeData: Error", e);
//       return null;
//     }
//   };
// }
