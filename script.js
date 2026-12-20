let pyodide;

async function initPyodide() {
	pyodide = await loadPyodide({ indexUrl: "https://cdn.jsdelivr.net/pyodide/v0.26.0/full/" });
	await pyodide.loadPackage("micropip");
	await pyodide.runPythonAsync(`
		import micropip
		await micropip.install("https://files.pythonhosted.org/packages/c7/16/0c26a7bdfd20cba49a011b1095461be120c53df3926e9843fccfb9530e72/reportlab-4.4.5-py3-none-any.whl")
		await micropip.install("pillow")
	`);
	console.log("Pyodide and ReportLab ready!");
}

initPyodide();

function hex2a(hexx)
{
	var hex = hexx.toString();//force conversion
	var str = '';
	for (var i = 0; i < hex.length; i += 2)
		str += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
	return str;
}

document.getElementById("pdfForm").addEventListener("submit", async (e) => {
	e.preventDefault();
	const test = document.getElementById("textInput").value;
	const rounds = document.getElementById("rounds").value.parseInt;

	const pythonCode = `
from reportlab.lib.pagesizes import letter, A4
from reportlab.pdfgen import canvas
import js
import string

# =============================================================================
# BEGIN ST JACOB's PAIRINGS
# =============================================================================

formats = {
3: """01 1 A+A:B+C|02 1 B+B:C+A|03 1 C+C:A+B""",
4: """01 1 A+B:C+D|02 1 C+A:D+B|03 1 B+C:A+D""",
5: """01 1 A+E:D+B|02 1 B+C:E+D|03 1 D+A:C+E|04 1 E+B:A+C|05 1 C+D:B+A""",
6: """01 1 C+C:A+A|01 2 D+E:F+B|02 1 E+E:D+D|02 2 B+C:A+F|03 1 B+B:C+C|03 2 D+F:E+A|04 1 A+A:E+E|04 2 C+F:B+D|05 1 C+C:F+F|05 2 A+D:E+B|06 1 D+D:B+B|06 2 F+E:C+A|07 1 F+F:E+E|07 2 A+B:D+C""",
7: """01 1 A+A:B+C|01 2 G+E:D+F|02 1 G+G:C+D|02 2 F+B:A+E|03 1 F+F:D+A|03 2 E+C:G+B|04 1 E+E:A+G|04 2 B+D:F+C|05 1 B+B:G+F|05 2 C+A:E+D|06 1 C+C:F+E|06 2 D+G:B+A|07 1 D+D:E+B|07 2 A+F:C+G""",
8: """01 1 H+G:F+C|01 2 B+A:D+E|02 1 G+D:H+E|02 2 C+B:F+A|03 1 H+C:E+B|03 2 D+A:G+F|04 1 E+G:B+F|04 2 A+C:D+H|05 1 A+E:C+G|05 2 F+H:B+D|06 1 C+D:G+B|06 2 E+F:H+A|07 1 D+F:E+C|07 2 B+H:A+G""",
9: """01 1 B+C:D+G|01 2 E+I:F+H|02 1 C+A:E+H|02 2 F+G:D+I|03 1 A+B:F+I|03 2 D+H:E+G|04 1 E+F:G+A|04 2 H+C:I+B|05 1 F+D:H+B|05 2 I+A:G+C|06 1 D+E:I+C|06 2 G+B:H+A|07 1 H+I:A+D|07 2 B+F:C+E|08 1 I+G:B+E|08 2 C+D:A+F|09 1 G+H:C+F|09 2 A+E:B+D""",
10: """01 1 A+A:H+H|01 2 D+F:E+J|01 3 B+C:G+I|02 1 E+E:G+G|02 2 J+I:H+F|02 3 C+A:B+D|03 1 C+C:F+F|03 2 I+E:J+B|03 3 H+A:D+G|04 1 G+G:I+I|04 2 B+H:C+J|04 3 E+D:A+F|05 1 J+J:C+C|05 2 F+I:A+G|05 3 B+E:H+D|06 1 H+H:E+E|06 2 A+D:B+I|06 3 C+F:J+G|07 1 D+D:J+J|07 2 E+A:I+C|07 3 G+H:F+B|08 1 C+C:A+A|08 2 D+J:G+B|08 3 F+E:I+H|09 1 F+F:B+B|09 2 E+G:J+A|09 3 D+I:H+C|10 1 I+I:D+D|10 2 G+C:E+H|10 3 A+B:F+J|11 1 B+B:E+E|11 2 F+G:C+D|11 3 J+H:I+A""",
11: """01 1 C+C:I+K|01 2 D+B:A+J|01 3 G+F:E+H|02 1 A+A:G+J|02 2 K+H:C+I|02 3 B+E:F+D|03 1 F+F:K+D|03 2 E+C:H+B|03 3 J+I:A+G|04 1 H+H:J+B|04 2 D+G:F+K|04 3 C+A:I+E|05 1 I+I:D+E|05 2 A+F:G+C|05 3 B+K:H+J|06 1 G+G:B+C|06 2 E+J:I+D|06 3 F+H:K+A|07 1 K+K:E+A|07 2 H+I:J+F|07 3 C+D:G+B|08 1 J+J:C+F|08 2 A+B:K+E|08 3 I+G:D+H|09 1 D+D:A+H|09 2 G+K:B+I|09 3 F+E:J+C|10 1 B+B:F+I|10 2 H+C:D+A|10 3 K+J:E+G|11 1 E+E:H+G|11 2 J+D:C+K|11 3 I+A:B+F""",
12: """01 1 E+G:I+J|01 2 L+A:B+H|01 3 C+F:D+K|02 1 L+D:E+K|02 2 F+I:G+C|02 3 H+J:A+B|03 1 I+A:J+F|03 2 K+B:D+E|03 3 L+G:H+C|04 1 C+E:G+H|04 2 L+J:K+F|04 3 A+D:B+I|05 1 L+B:C+I|05 2 D+G:E+A|05 3 F+H:J+K|06 1 G+J:H+D|06 2 I+K:B+C|06 3 L+E:F+A|07 1 A+C:E+F|07 2 L+H:I+D|07 3 J+B:K+G|08 1 L+K:A+G|08 2 B+E:C+J|08 3 D+F:H+I|09 1 E+H:F+B|09 2 G+I:K+A|09 3 L+C:D+J|10 1 J+A:C+D|10 2 L+F:G+B|10 3 H+K:I+E|11 1 L+I:J+E|11 2 K+C:A+H|11 3 B+D:F+G""",
13: """01 1 E+M:K+H|01 2 B+I:D+L|01 3 F+J:G+C|02 1 B+A:G+J|02 2 D+M:F+I|02 3 K+L:C+H|03 1 D+E:C+L|03 2 F+A:K+M|03 3 G+I:H+J|04 1 F+B:H+I|04 2 K+E:G+A|04 3 C+M:J+L|05 1 K+D:J+M|05 2 G+B:C+E|05 3 H+A:L+I|06 1 G+F:L+A|06 2 C+D:H+B|06 3 J+E:I+M|07 1 C+K:I+E|07 2 H+F:J+D|07 3 L+B:M+A|08 1 H+G:M+B|08 2 J+K:L+F|08 3 I+D:A+E|09 1 J+C:A+D|09 2 L+G:I+K|09 3 M+F:E+B|10 1 L+H:E+F|10 2 I+C:M+G|10 3 A+K:B+D|11 1 I+J:B+K|11 2 M+H:A+C|11 3 E+G:D+F|12 1 M+L:D+G|12 2 A+J:E+H|12 3 B+C:F+K|13 1 A+I:F+C|13 2 E+L:B+J|13 3 D+H:K+G""",
14: """01 1 H+H:N+N|01 2 F+J:I+A|01 3 D+C:L+B|01 4 M+G:E+K|02 1 F+F:J+J|02 2 N+M:H+L|02 3 K+D:C+A|02 4 E+I:G+B|03 1 A+A:H+H|03 2 E+N:M+J|03 3 G+K:D+L|03 4 B+C:I+F|04 1 N+N:G+G|04 2 D+H:I+K|04 3 M+A:B+J|04 4 F+L:C+E|05 1 C+C:D+D|05 2 N+L:B+E|05 3 F+G:H+I|05 4 J+A:K+M|06 1 L+L:I+I|06 2 M+C:A+G|06 3 K+J:B+N|06 4 H+E:F+D|07 1 B+B:K+K|07 2 J+L:F+H|07 3 A+D:E+G|07 4 I+M:N+C|08 1 J+J:C+C|08 2 D+E:N+I|08 3 B+M:F+K|08 4 G+L:H+A|09 1 I+I:F+F|09 2 J+N:G+D|09 3 K+H:M+E|09 4 A+B:L+C|10 1 D+D:M+M|10 2 G+H:J+C|10 3 E+F:L+K|10 4 N+A:I+B|11 1 I+I:E+E|11 2 L+A:K+N|11 3 D+B:J+H|11 4 C+G:M+F|12 1 G+G:B+B|12 2 C+I:H+M|12 3 A+K:N+F|12 4 D+J:E+L|13 1 M+M:L+L|13 2 N+D:A+F|13 3 J+E:C+H|13 4 K+B:G+I|14 1 E+E:A+A|14 2 B+F:M+D|14 3 H+N:K+C|14 4 L+I:J+G|15 1 K+K:J+J|15 2 L+M:D+I|15 3 C+F:N+G|15 4 B+H:A+E""",
15: """01 1 A+A:G+N|01 2 B+H:C+D|01 3 E+O:L+I|01 4 F+J:K+M|02 1 C+I:D+E|02 2 G+K:L+N|02 3 F+A:M+J|02 4 B+B:H+O|03 1 H+L:M+O|03 2 C+C:I+A|03 3 G+B:N+K|03 4 D+J:E+F|04 1 D+D:J+B|04 2 E+K:F+G|04 3 H+C:O+L|04 4 I+M:N+A|05 1 F+L:G+H|05 2 J+N:O+B|05 3 I+D:A+M|05 4 E+E:K+C|06 1 K+O:A+C|06 2 F+F:L+D|06 3 J+E:B+N|06 4 G+M:H+I|07 1 G+G:M+E|07 2 H+N:I+J|07 3 K+F:C+O|07 4 L+A:B+D|08 1 I+O:J+K|08 2 M+B:C+E|08 3 L+G:D+A|08 4 H+H:N+F|09 1 N+C:D+F|09 2 I+I:O+G|09 3 M+H:E+B|09 4 J+A:K+L|10 1 J+J:A+H|10 2 K+B:L+M|10 3 N+I:F+C|10 4 O+D:E+G|11 1 L+C:M+N|11 2 A+E:F+H|11 3 O+J:G+D|11 4 K+K:B+I|12 1 B+F:G+I|12 2 L+L:C+J|12 3 A+K:H+E|12 4 M+D:N+O|13 1 M+M:D+K|13 2 N+E:O+A|13 3 B+L:I+F|13 4 C+G:H+J|14 1 O+F:A+B|14 2 D+H:I+K|14 3 C+M:J+G|14 4 N+N:E+L|15 1 E+I:J+L|15 2 O+O:F+M|15 3 D+N:K+H|15 4 A+G:B+C"""
}

def updateGames(all_games, user, this_round, partner, opponents):
	if (user == None):
		return

	if user not in all_games:
		all_games[user] = dict()

	if this_round in all_games[user]:
		raise Exception("already has round")

	all_games[user][this_round] = { "partner": partner, "opponents": opponents}
	
def parseFormat(f):
	games_by_user = dict()

	for match in f.split("|"):
		match_properties = match.split(" ")

		this_round = int(match_properties[0])
		this_table = int(match_properties[1])

		teams = match_properties[2].split(":")
		team_a = teams[0].split("+")
		team_b = teams[1].split("+")

		player_a1 = team_a[0]
		player_a2 = team_a[1]
		if (player_a2 == player_a1):
			player_a2 = None
		player_b1 = team_b[0]
		player_b2 = team_b[1]
		if (player_b2 == player_b1):
			player_b2 = None

		updateGames(games_by_user, player_a1, this_round, player_a2, [*{*team_b}])
		updateGames(games_by_user, player_a2, this_round, player_a1, [*{*team_b}])
		updateGames(games_by_user, player_b1, this_round, player_b2, [*{*team_a}])
		updateGames(games_by_user, player_b2, this_round, player_b1, [*{*team_a}])

	return games_by_user

# =============================================================================
# BEGIN SCORESHEETS
# =============================================================================

inch = 25.4

# Layout constants
pagesize = A4
margin = 0.45 * inch
opponent_w = 120
num_games = 10
cell_height = 25
row_block_height = 2*cell_height + 10
CELL_W = 60
TOTAL_W = 120

title = js.document.getElementById("title").value
rounds = int(js.document.getElementById("rounds").value)
text = js.document.getElementById("textInput").value
players = [x.strip() for x in text.splitlines() if x.strip()]
name_map = dict(zip(string.ascii_uppercase, players))

print(f"num players {len(players)}")
games = parseFormat(formats[len(players)])
print(formats[len(players)])
print(games)

def drawGameRow(c, top_y, game):
	if (game == None):
		c.setFont("Helvetica-Bold", 14)
		c.drawString(margin*1.2, top_y - (cell_height*0.8), "SKIP")
	else:
		c.setFont("Helvetica-Bold", 14)
		c.drawString(margin*1.2, top_y - (cell_height*0.8), " & ".join(name_map[k] for k in game["opponents"]))
		c.drawString(margin*1.2, top_y - (cell_height*1.8), f"Partner: {name_map.get(game["partner"])}")
	
	# Opponent name box (top row)
	c.rect(margin, top_y - cell_height, opponent_w, cell_height)
	# Bottom row blank under Opponent
	# c.rect(margin, top_y - 2 * cell_height, opponent_w, cell_height)

	# Round boxes
	x = margin + opponent_w + 10

	# --- Points row (top row) ---
	for r in range(rounds):
		c.rect(x, top_y - cell_height, CELL_W, cell_height)
		x += CELL_W

	# Total points (top row)
	c.rect(x+10, top_y - cell_height, TOTAL_W, cell_height)

	# --- 20s row (bottom row) ---
	x = margin + opponent_w + 10
	for r in range(rounds):
		c.rect(x, top_y - 2 * cell_height, CELL_W, cell_height)
		x += CELL_W

	# Total 20s (bottom row)
	c.rect(x+10, top_y - 2 * cell_height, TOTAL_W, cell_height)


def drawPage(c, name, letter):

	width, height = pagesize

	y = height - margin

	# Title
	c.setFont("Helvetica-Bold", 22)
	c.drawCentredString(width / 2, y-20, title) #"Crokinole Tournament Scoresheet")
	y -= 60

	# Player name
	c.setFont("Helvetica-Bold", 14)
	c.drawString(margin, y, f"Player Name:      {name} ({letter})")
	c.line(margin + 110, y - 2, margin + 320, y - 2)
	y -= 40

	# Column headers
	c.setFont("Helvetica-Bold", 14)


	x = margin
	c.drawString(x, y, "Opponent")
	x += opponent_w + 10

	for r in range(0, rounds):
		c.drawString(x, y, f"R{r+1}")
		x += CELL_W

	x += 10

	c.drawString(x, y, "Total Pts / 20s")
	x += 120

	y -= 12
	c.line(margin, y, width - margin, y)
	y -= 12


	c.setFont("Helvetica", 9)

	num_games = len(games[letter])
	for g in range(num_games):
		print(f"drawing row {g} for {name} with letter {letter}")
		print(games)
		top_y = y
		drawGameRow(c, y, games[letter].get(g+1))
		# Move to next game's 2-row block
		y -= row_block_height

	# Grand totals
	y -= 20
	c.setFont("Helvetica-Bold", 11)
	c.drawString(margin, y, "Grand Total Points:")
	c.rect(margin + 150, y - 4, 120, 20)

	c.drawString(margin + 300, y, "Grand Total 20s:")
	c.rect(margin + 430, y - 4, 120, 20)

	# Footer
	#c.setFont("Helvetica-Oblique", 9)
	#c.drawCentredString(width / 2, 0.45 * inch, "Generated with ReportLab")

	c.showPage()

filename = "output.pdf"
c = canvas.Canvas(filename, pagesize=pagesize)

player_ord = 0
for player in players:
	player_letter = chr(ord('A') + player_ord)
	player_ord += 1
	player_name = player 
	drawPage(c, player_name, player_letter)
c.save()

with open(filename, "rb") as f:
	data = f.read().hex()
data
	`;

	//const pdfBytes = await pyodide.runPythonAsync(pythonCode);
	const pdfBytes = hex2a(pyodide.runPython(pythonCode));
	const blob = new Blob([pdfBytes], { type: "application/pdf" });
	const url = URL.createObjectURL(blob);

	const link = document.getElementById("downloadLink");
	link.href = url;
	link.download = "output.pdf";
	link.style.display = "inline";
	link.textContent = "Download PDF";

	const inline = document.getElementById("inlineView");
	inline.src = url;
	inline.style.display = "inline";
});
