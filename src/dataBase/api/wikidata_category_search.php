<?php
header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");

$apikey=$_GET['apikey'];
//$rate=$_GET['rate'];
$limit=$_GET['limit'];
$lon_min=$_GET['lon_min'];
$lon_max=$_GET['lon_max'];
$lat_min=$_GET['lat_min'];
$lat_max=$_GET['lat_max'];
$name=$_GET['name'];
$types=$_GET['types'];
	
$url = "https://api.opentripmap.com/0.1/en/places/bbox";
//$url = $url . "?rate=" . $rate;
$url = $url . "?apikey=" . $apikey;
$url = $url . "&limit=" . $limit;
$url = $url . "&lon_min=" . $lon_min;
$url = $url . "&lon_max=" . $lon_max;
$url = $url . "&lat_min=" . $lat_min;
$url = $url . "&lat_max=" . $lat_max;
if($name!="") $url = $url . "&name=" . urlencode($name);
if($types!="") $url = $url . "&types=" . urlencode($types);

$ch = curl_init();
// Will return the response, if false it print the response
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_VERBOSE, true);
curl_setopt($ch, CURLOPT_STDERR, fopen('php://stderr', 'w'));

//echo $url;
// Set the url
curl_setopt($ch, CURLOPT_URL, $url);
// Execute
$result=curl_exec($ch) or die ('Error, curl failed' . $url);

// Closing
curl_close($ch);

//var_dump(json_decode($result, true));
echo $result;

?> 
