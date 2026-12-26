<?php

// CHANGE THE TWO LINES BELOW
$email_subject = "Contact Us for Insync Realty (Google PPC)";

$name = $_POST['name'];
$Email = $_POST['email'];
$telephone = $_POST['phone'];
$utm_source = $_POST['utm_source'];
$message = "Insync Realty";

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

file_put_contents("insync-realty-leads.txt", PHP_EOL . $date, FILE_APPEND | LOCK_EX);
file_put_contents("insync-realty-leads.txt", PHP_EOL . $body, FILE_APPEND | LOCK_EX);

// Replace with your email
$status = mail("vivek.jha0006@gmail.com,vivek@eleganceenterprises.in,ujwal@eleganceenterprises.in,deep@eleganceenterprises.in", $email_subject, $body);

if ($status) {
    file_put_contents("insync-realty-leads.txt", PHP_EOL . "Email Sent", FILE_APPEND | LOCK_EX);
} else {
    file_put_contents("insync-realty-leads.txt", PHP_EOL . "Email Not Sent", FILE_APPEND | LOCK_EX);
}

// Redirect to thank you page
header("Location: thankyou.html");
exit();

?>

<!DOCTYPE html>
<html>
<head>
</head>
<body>
</body>
</html>
