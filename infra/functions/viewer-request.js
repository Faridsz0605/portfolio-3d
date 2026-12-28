// CloudFront Function (cloudfront-js-2.0), viewer-request.
// 1) www -> apex (301)  2) SPA fallback: extensionless paths -> /index.html
function handler(event) {
  var request = event.request;
  var host = request.headers.host ? request.headers.host.value : "";

  if (host.indexOf("www.") === 0) {
    var qs = Object.keys(request.querystring)
      .map(function (k) {
        var q = request.querystring[k];
        return q.value === "" ? k : k + "=" + q.value;
      })
      .join("&");
    return {
      statusCode: 301,
      statusDescription: "Moved Permanently",
      headers: {
        location: {
          value: "https://" + host.substring(4) + request.uri + (qs ? "?" + qs : ""),
        },
      },
    };
  }

  var last = request.uri.split("/").pop();
  if (last.indexOf(".") === -1) {
    request.uri = "/index.html";
  }
  return request;
}
