import os
from PIL import Image, ImageDraw, ImageFont
os.makedirs("og", exist_ok=True)
W,H=1200,630
CREAM=(255,241,236); TEAL=(23,109,112); DEEP=(18,92,96); CORAL=(219,112,94)
B="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def f(p,s): return ImageFont.truetype(p,s)
def wrap(d,text,font,maxw):
    words=text.split(); lines=[]; cur=""
    for w in words:
        t=(cur+" "+w).strip()
        if d.textlength(t,font=font)<=maxw: cur=t
        else:
            if cur: lines.append(cur)
            cur=w
    if cur: lines.append(cur)
    return lines
pages={
 "home":("Holiday Footnotes","City-break notebooks: closures, tickets, budgets, checked against official pages"),
 "paris-museum-closing-days":("Paris museums","Museums open on Monday in Paris, and which ones close"),
 "holiday-week-museum-closures":("Holiday week","Museums open on Christmas Day in Europe"),
 "prague-airport-city-ticket":("Prague airport","Which ticket covers the bus and the metro"),
 "etias-not-open-yet":("Entry rules","ETIAS start date: why you cannot apply yet"),
 "italy-free-museum-sunday":("Italy","Free museums on the first Sunday of the month"),
 "venice-access-fee-paused":("Venice","Access fee 2027: what applies now"),
 "rome-colosseum-ticket-rules":("Rome","Colosseum ticket rules: one entrance, 75 minutes"),
 "belem-monday-rule":("Lisbon","Belem closes on Mondays: the rule and the workaround"),
 "city-break-cost-calculator":("Budget","City break cost calculator: the whole trip on one page"),
 "city-break-spending-money":("Budget","How much spending money a city break needs"),
 "seville-notebook":("Seville","Seville notebook: the details that change a short break"),
 "city-tax-paris-and-amsterdam":("Budget","City tax: Paris and Amsterdam charge it differently"),
 "no-cooling-off-hotel-bookings":("Before you book","The 14-day right to cancel does not cover hotel bookings"),
 "flight-delay-compensation":("Getting there","What EU rules give you when the flight lands three hours late"),
 "train-delay-rights":("Getting there","EU rail rules start at 60 minutes, not three hours"),
 "crossed-out-price-rules":("Before you book","A crossed-out price has a 30-day rule behind it"),
 "what-a-hotel-rate-includes":("Before you book","The rate you are shown should be the whole price"),
 "ehic-what-it-covers":("Before you book","The EHIC card covers less than you think"),
 "package-travel-rules-2026":("Before you book","New package rules, and when they actually bind"),
 "lost-luggage-compensation-limit":("Getting there","The baggage limit changed in 2024, the EU page did not"),
 "ferry-delay-rights":("Getting there","A ferry is late at 90 minutes, not three hours"),
}
for slug,(kicker,headline) in pages.items():
    img=Image.new("RGB",(W,H),CREAM); d=ImageDraw.Draw(img)
    d.rectangle([0,0,26,H],fill=TEAL)
    d.rectangle([0,0,W,10],fill=TEAL)
    d.text((70,58),"HOLIDAY FOOTNOTES",font=f(B,26),fill=TEAL)
    d.text((70,96),kicker.upper(),font=f(R,22),fill=(120,120,120))
    lines=wrap(d,headline,f(B,54),W-140)[:3]
    y=190
    for line in lines:
        d.text((70,y),line,font=f(B,54),fill=DEEP); y+=70
    d.rectangle([70,y+14,190,y+22],fill=CORAL)
    d.rectangle([0,H-86,W,H],fill=DEEP)
    d.text((70,H-60),"holiday-footnotes.pages.dev",font=f(B,30),fill=(255,255,255))
    d.text((70,H-30),"Checked against official sources. No prices, no bookings.",font=f(R,20),fill=(200,232,230))
    img.save("og/%s.png"%slug)
print("done")
