<?php
header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");

$xid=$_GET['xid'];
$apikey=$_GET['apikey'];
	
$url = "https://api.opentripmap.com/0.1/en/places/xid/" . $xid . "?apikey=" . $apikey;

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
