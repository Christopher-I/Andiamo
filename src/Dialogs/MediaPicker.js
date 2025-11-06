import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import ExifParser from 'exif-parser';

const base64ToArrayBuffer = (base64) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
};

const handleImagePick = async () => {
    const res = await DocumentPicker.getDocumentAsync({
        type: 'image/*',
        copyToCacheDirectory: true,
    });

    if (res.canceled) return;

    const pickedFile = res.assets[0];
    const fileUri = pickedFile.uri;
    console.log(pickedFile);
    if (!pickedFile) return;

    setPhotoUri(fileUri);
    setFile({
        uri: pickedFile.uri,
        type: pickedFile.mimeType,
        name: pickedFile.name,
        size: pickedFile.size,
    });
    setPhotoSrc(fileUri);

    try {
        const fileInfo = await FileSystem.readAsStringAsync(fileUri, {
            encoding: FileSystem.EncodingType.Base64,
        });

        const arrayBuffer = base64ToArrayBuffer(fileInfo);
        const parser = ExifParser.create(arrayBuffer);
        const result = parser.parse();

        console.log("Result:", result);

        const exif = result.tags;
        if (!exif) {
            console.error("No EXIF data found");
            return;
        }

    } catch (err) {
        console.error("EXIF parsing failed", err);
    }
};