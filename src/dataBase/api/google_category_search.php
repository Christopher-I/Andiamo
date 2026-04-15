<?php
header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
//ini_set('display_errors', 1);
//ini_set('display_startup_errors', 1);
//error_reporting(E_ALL);

//$location=$_POST['location'];
//if($location!="")
//{
//	$radius=$_POST['radius'];
//	$query=$_POST['query'];
//}
//else
//{
	$location=$_GET['location'];
	$radius=$_GET['radius'];
	$type=$_GET['type'];
	$pagetoken=$_GET['pagetoken'];
//}
$api_key = getenv('GOOGLE_PLACES_API_KEY');
if (!$api_key) {
    http_response_code(500);
    echo json_encode(["error" => "GOOGLE_PLACES_API_KEY not configured"]);
    exit;
}

$url1 = "https://maps.googleapis.com/maps/api/place/textsearch/json";
$url = $url1;
$url = $url . "?location=" . $location;
$url = $url . "&radius=" . $radius;
$url = $url . "&key=" . $api_key;
$url = $url . "&query=&type=" . $type;
if($pagetoken != "") $url = $url1 . "?pagetoken=" . $pagetoken . "&key=" . $api_key;

//echo $url;
$ch = curl_init();
// Will return the response, if false it print the response
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
// Set the url
curl_setopt($ch, CURLOPT_URL,$url);
// Execute
$result=curl_exec($ch) or die ('Error, curl failed' . $url);
// Closing
curl_close($ch);

// Will dump a beauty json :3
//var_dump(json_decode($result, true));
echo $result;

?> 
