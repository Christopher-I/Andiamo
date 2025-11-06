<?php
header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");

$pageids=$_GET['pageids'];

$url = "https://en.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages|coordinates&format=json&exintro=1&exlimit=1&exchars=200&pithumbsize=800";
$url = $url . "&pageids=" . $pageids;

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
