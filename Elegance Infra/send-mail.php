<?php

// CHANGE THE TWO LINES BELOW
$email_subject = "Contact Us for Elegance Infra (Google PPC)";

$name = $_POST['name'];
$Email = $_POST['email'];
$telephone = $_POST['phone'];
$utm_source = $_POST['utm_source'];
$message = "Elegance Infra";

// Get IP Address
$ip_address = $_SERVER['REMOTE_ADDR'];

// Get the current date
date_default_timezone_set("Asia/Kolkata");
$date = date('d/m/y h:i:s a');

$body = '';

$body .= "Name: " . $name . "\n"; 
$body .= "Email: " . $Email . "\n"; 
$body .= "Telephone: " . $telephone . "\n"; 
$body .= "Message: " . $message . "\n"; 
$body .= "IP Address: " . $ip_address . "\n";
$body .= "Source: " . $utm_source . "\n";

file_put_contents("elegance-infra-leads.txt", PHP_EOL . $date, FILE_APPEND | LOCK_EX);
file_put_contents("elegance-infra-leads.txt", PHP_EOL . $body, FILE_APPEND | LOCK_EX);

// Replace with your email
$status = mail("vivek.jha0006@gmail.com,vivek@eleganceenterprises.in,ujwal@eleganceenterprises.in", $email_subject, $body);
sendGoogleAdsData($name, $telephone, $message, $Email);

if ($status) {
    file_put_contents("elegance-infra-leads.txt", PHP_EOL . "Email Sent", FILE_APPEND | LOCK_EX);
} else {
    file_put_contents("elegance-infra-leads.txt", PHP_EOL . "Email Not Sent", FILE_APPEND | LOCK_EX);
}

file_put_contents("elegance-infra-leads.txt", PHP_EOL . "=====================", FILE_APPEND | LOCK_EX);

// Leadrat Function
function sendGoogleAdsData($name, $mobile, $notes, $email) {
    $curl = curl_init();
 
    $postData = json_encode(array(
        'name' => $name,
        'mobile' => $mobile,
        'project' => $notes,
        'subsource' => $notes,
        'email' => $email
    ));
 
    curl_setopt_array($curl, array(
        CURLOPT_URL => 'https://connect.leadrat.com/api/v1/integration/GoogleAds',
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_ENCODING => '',
        CURLOPT_MAXREDIRS => 10,
        CURLOPT_TIMEOUT => 0,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
        CURLOPT_CUSTOMREQUEST => 'POST',
        CURLOPT_POSTFIELDS => $postData,
        CURLOPT_HTTPHEADER => array(
            'API-Key: OWI4Nzc3MzYtYTRiMS00Y2U1LThlMWEtMWY3Yzc0NzdhNWQ4',
            'Content-Type: application/json'
        ),
    ));

    $response = curl_exec($curl);
 
    if (curl_errno($curl)) {
        echo 'Error:' . curl_error($curl);
    }
 
    curl_close($curl);
}
// Leadrat end
?>

<!DOCTYPE html>
<html>
<head>
    <meta HTTP-EQUIV="REFRESH" content="0; url=thankyou.html">
</head>
<body>
</body>
</html>
