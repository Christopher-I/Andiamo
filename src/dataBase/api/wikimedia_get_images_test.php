<?php
header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");

$gsrsearch=$_GET['gsrsearch'];

$url = "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=50&gsroffset=20&prop=imageinfo&iiprop=url|canonicaltitle&iilimit=1&iiurlwidth=800";
$url = $url . '&gsrsearch=' . str_replace("+", "%20", urlencode($gsrsearch));
die ('URL: ' . $url);

$ch = curl_init();
// Will return the response, if false it print the response
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_VERBOSE, true);
curl_setopt($ch, CURLOPT_STDERR, fopen('php://stderr', 'w'));

// Set the url
curl_setopt($ch, CURLOPT_URL, $url);
// Execute
$result=curl_exec($ch) or die ('Error, curl failed' . $url);

// Closing
curl_close($ch);

//var_dump(json_decode($result, true));
echo $result;

?> 
