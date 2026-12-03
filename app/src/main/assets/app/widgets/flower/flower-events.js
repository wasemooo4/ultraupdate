
/* Numeric Flower settings are independent manual inputs. */
document.addEventListener("input",function(event){if(event.target&&["flowerPetalSize","flowerDistance","flowerCoreSize","flowerValueSize","flowerCoreTextSize","flowerNameSize"].includes(event.target.id))updateFlowerRangeLabels();});
document.addEventListener("change",function(event){if(event.target&&["flowerPetalSize","flowerDistance","flowerCoreSize","flowerValueSize","flowerCoreTextSize","flowerNameSize"].includes(event.target.id))updateFlowerRangeLabels();});
