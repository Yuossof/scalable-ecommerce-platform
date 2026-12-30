import urllib.request
import json


url = "https://api.bridge0.tech/api"

with open("products.json", "r") as file:
    products = json.load(file)

print(products)

with urllib.request.urlopen(url) as response:
    data = response.read().decode("utf-8")
    print(data)


import urllib.request
import json

for product in products:
    if product["category"]:
        data = json.dumps(product).encode("utf-8")

        req = urllib.request.Request(
            url+"/categories",
            data=data,
            headers={"Content-Type": "application/json"},
            method="POST"
        )

        with urllib.request.urlopen(req) as response:
            print(response.status)