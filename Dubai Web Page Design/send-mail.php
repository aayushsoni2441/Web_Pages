<?php

// recipient email(s) and Leadrat API key
$recipients      = "vivek.jha0006@gmail.com,vivek@eleganceenterprises.in,ujwal@eleganceenterprises.in";
$leadrat_api_key = "OWI4Nzc3MzYtYTRiMS00Y2U1LThlMWEtMWY3Yzc0NzdhNWQ4";

// Inputs: name, phone, email, budget, unit_type, purchase_timeline, hidden "source"
function field($key, $default = '') {
    return isset($_POST[$key]) ? trim($_POST[$key]) : $default;
}

$name              = field('name');
$email             = field('email');
$phone             = field('phone');
$budget            = field('budget');
$unit_type         = field('unit_type');
$purchase_timeline = field('purchase_timeline');
$source            = field('source', 'Website Form');

// Basic required-field check (mirrors client-side validation in script.js)
if ($name === '' || $email === '' || $phone === '') {
    http_response_code(400);
    die('Missing required fields.');
}

// Strip line breaks from anything used in the mail subject (header injection guard)
$source_clean  = str_replace(array("\r", "\n"), ' ', $source);
$email_subject = "Shahrukhz by Danube Enquiry — " . $source_clean;

// Get IP Address
$ip_address = $_SERVER['REMOTE_ADDR'];

// Current date (Dubai timezone)
date_default_timezone_set("Asia/Dubai");
$date = date('d/m/y h:i:s a');

$body  = "Name: " . $name . "\n";
$body .= "Email: " . $email . "\n";
$body .= "Phone: " . $phone . "\n";
$body .= "Budget: " . $budget . "\n";
$body .= "Unit Type: " . $unit_type . "\n";
$body .= "Purchase Timeline: " . $purchase_timeline . "\n";
$body .= "Enquiry Source: " . $source . "\n";
$body .= "IP Address: " . $ip_address . "\n";

file_put_contents("shahrukhz-by-danube-leads.txt", PHP_EOL . $date, FILE_APPEND | LOCK_EX);
file_put_contents("shahrukhz-by-danube-leads.txt", PHP_EOL . $body, FILE_APPEND | LOCK_EX);

$status = mail($recipients, $email_subject, $body);

// Leadrat: "project" is the project name; budget/unit/timeline go in a notes-style summary
$project = "Shahrukhz by Danube";
$notes   = "Budget: " . $budget . " | Unit Type: " . $unit_type . " | Timeline: " . $purchase_timeline;
sendGoogleAdsData($name, $phone, $project, $email, $source, $leadrat_api_key, $notes);

if ($status) {
    file_put_contents("shahrukhz-by-danube-leads.txt", PHP_EOL . "Email Sent", FILE_APPEND | LOCK_EX);
} else {
    file_put_contents("shahrukhz-by-danube-leads.txt", PHP_EOL . "Email Not Sent", FILE_APPEND | LOCK_EX);
}

file_put_contents("shahrukhz-by-danube-leads.txt", PHP_EOL . "=====================", FILE_APPEND | LOCK_EX);

// Leadrat Function
function sendGoogleAdsData($name, $mobile, $project, $email, $subsource, $apiKey, $notes = '') {
    $curl = curl_init();

    $postData = json_encode(array(
        'name'      => $name,
        'mobile'    => $mobile,
        'project'   => $project,
        'subsource' => $subsource,
        'email'     => $email,
        'notes'     => $notes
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
            'API-Key: ' . $apiKey,
            'Content-Type: application/json'
        ),
    ));

    $response = curl_exec($curl);

    if (curl_errno($curl)) {
        error_log('Leadrat CURL Error: ' . curl_error($curl));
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
