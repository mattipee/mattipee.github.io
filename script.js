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


inch = 25.4

# Layout constants
pagesize = A4
margin = 0.45 * inch
opponent_w = 120
num_games = 10
row_block_height = 38
cell_height = 16
CELL_W = 60
TOTAL_W = 120

title = js.document.getElementById("title").value
rounds = int(js.document.getElementById("rounds").value)
text = js.document.getElementById("textInput").value

def drawGameRow(c, top_y):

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


def drawPage(c):

	width, height = pagesize

	y = height - margin

	# Title
	c.setFont("Helvetica-Bold", 22)
	c.drawCentredString(width / 2, y, title) #"Crokinole Tournament Scoresheet")
	y -= 40

	# Player name
	c.setFont("Helvetica-Bold", 14)
	c.drawString(margin, y, "Player Name:")
	c.line(margin + 110, y - 2, margin + 320, y - 2)
	y -= 40

	# Column headers
	c.setFont("Helvetica-Bold", 11)


	x = margin
	c.drawString(x, y, "Opponent")
	x += opponent_w + 10

	for r in range(0, rounds):
		c.drawString(x, y, f"R{r+1}")
		x += CELL_W

	x += 10

	c.drawString(x, y, "Total Pts")
	x += 120

	y -= 12
	c.line(margin, y, width - margin, y)
	y -= 12


	c.setFont("Helvetica", 9)

	for g in range(num_games):
		top_y = y
		drawGameRow(c, y)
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
	c.setFont("Helvetica-Oblique", 9)
	c.drawCentredString(width / 2, 0.45 * inch, "Generated with ReportLab")

	c.showPage()

filename = "output.pdf"
c = canvas.Canvas(filename, pagesize=pagesize)
for player in text.splitlines():
	drawPage(c)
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
