<?php
header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");

$q=$_GET['q'];

$url = "https://api.openai.com/v1/chat/completions";

$curl = curl_init();
curl_setopt($curl, CURLOPT_URL, $url);
curl_setopt($curl, CURLOPT_HTTPHEADER, array('Accept: application/json', 'Content-Type: application/json', 'Authorization: Bearer ' . getenv('OPENAI_API_KEY')));
curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);

$data = <<<DATA
{
  "model": "gpt-4",
  "messages": [{"role": "user", "content": $q}],
  "temperature": 0,
  "max_tokens": 3048,
  "top_p": 1,
  "frequency_penalty": 0,
  "presence_penalty": 0
}
DATA;
curl_setopt($curl, CURLOPT_POSTFIELDS, $data);

$resp = curl_exec($curl);
curl_close($curl);

$resp_json = json_decode($resp, true);
$resp_json['choices'][0]['text'] = $resp_json['choices'][0]['message']['content'];
$resp = json_encode($resp_json);
//var_dump(json_decode($resp, true));
echo $resp;

?>
