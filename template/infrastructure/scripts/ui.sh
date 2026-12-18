# Terminal box and color helpers for POSIX sh.
# Source from trong and from a generated project:
#   . infrastructure/scripts/ui.sh
#   ui_init
#   ui_width_from "title" "a longer line"
#   ui_box_top
#   ui_box_head "TRONG 0.1.0" "Created"
#   ui_box_sep
#   ui_box_kv project my-app
#   ui_box_line "docker compose up --build"
#   ui_box_bottom

ui_fill() {
	n=$1
	ch=$2
	while [ "$n" -gt 0 ]; do
		printf '%s' "$ch"
		n=$((n - 1))
	done
}

ui_pad_right() {
	s=$1
	w=$2
	n=$((w - ${#s}))
	printf '%s' "$s"
	if [ "$n" -gt 0 ]; then
		ui_fill "$n" ' '
	fi
}

ui_init() {
	UI_BOLD=
	UI_HEAD=
	UI_CYAN=
	UI_GREEN=
	UI_RESET=
	if [ -t 1 ] && [ -z "${NO_COLOR:-}" ] && [ "${TERM:-dumb}" != dumb ]; then
		UI_BOLD=$(tput bold 2>/dev/null) || UI_BOLD=
		UI_CYAN=$(tput setaf 6 2>/dev/null) || UI_CYAN=
		UI_GREEN=$(tput setaf 2 2>/dev/null) || UI_GREEN=
		UI_RESET=$(tput sgr0 2>/dev/null) || UI_RESET=
		# Orange when the terminal has 256 colors; otherwise red.
		colors=$(tput colors 2>/dev/null) || colors=0
		if [ "${colors:-0}" -ge 256 ] 2>/dev/null; then
			UI_HEAD=$(tput setaf 208 2>/dev/null) || UI_HEAD=
		fi
		if [ -z "$UI_HEAD" ]; then
			UI_HEAD=$(tput setaf 1 2>/dev/null) || UI_HEAD=
		fi
	fi

	utf=0
	case ${LC_ALL:-${LC_CTYPE:-${LANG:-}}} in
	*[Uu][Tt][Ff]-8* | *[Uu][Tt][Ff]8*) utf=1 ;;
	esac
	if [ "$utf" -eq 1 ]; then
		UI_TL='┌'
		UI_TR='┐'
		UI_BL='└'
		UI_BR='┘'
		UI_H='─'
		UI_V='│'
		UI_ML='├'
		UI_MR='┤'
	else
		UI_TL='+'
		UI_TR='+'
		UI_BL='+'
		UI_BR='+'
		UI_H='-'
		UI_V='|'
		UI_ML='+'
		UI_MR='+'
	fi
	UI_PAD=3
	UI_INNER=${UI_INNER:-40}
}

ui_width_from() {
	UI_PAD=${UI_PAD:-3}
	inner=0
	for s in "$@"; do
		if [ ${#s} -gt "$inner" ]; then
			inner=${#s}
		fi
	done
	inner=$((inner + UI_PAD + UI_PAD))
	cols=$(tput cols 2>/dev/null) || cols=80
	max=$((cols - 4))
	if [ "$max" -lt 24 ]; then
		max=24
	fi
	if [ "$inner" -gt "$max" ]; then
		inner=$max
	fi
	UI_INNER=$inner
}

ui_box_rule() {
	printf '  %s%s%s\n' "$1" "$(ui_fill "$UI_INNER" "$UI_H")" "$2"
}

ui_box_top() {
	ui_box_rule "$UI_TL" "$UI_TR"
}

ui_box_sep() {
	ui_box_rule "$UI_ML" "$UI_MR"
}

ui_box_bottom() {
	ui_box_rule "$UI_BL" "$UI_BR"
}

ui_box_text() {
	pad=$(ui_fill "$UI_PAD" ' ')
	ui_pad_right "${pad}$1" "$UI_INNER"
}

ui_box_line() {
	printf '  %s%s%s\n' "$UI_V" "$(ui_box_text "$1")" "$UI_V"
}

# Word-wrap a sentence into the box. Width follows UI_INNER from ui_width_from.
ui_box_para() {
	width=$((UI_INNER - UI_PAD - UI_PAD))
	if [ "$width" -lt 8 ]; then
		width=8
	fi
	printf '%s\n' "$1" | fold -s -w "$width" | while IFS= read -r line || [ -n "$line" ]; do
		while [ "$line" != "${line% }" ]; do
			line=${line% }
		done
		[ -n "$line" ] && ui_box_line "$line"
	done
}

ui_box_blank() {
	ui_box_line ""
}

ui_box_green() {
	pad=$(ui_fill "$UI_PAD" ' ')
	n=$((UI_INNER - UI_PAD - ${#1}))
	if [ "$n" -lt 0 ]; then
		n=0
	fi
	printf '  %s%s%s%s%s%s\n' "$UI_V" "$(ui_fill "$n" ' ')" "$UI_GREEN" "$1" "$UI_RESET$pad" "$UI_V"
}

# Prefix in default color, suffix (URL) in cyan.
ui_box_url() {
	left=$1
	right=$2
	pad=$(ui_fill "$UI_PAD" ' ')
	n=$((UI_INNER - UI_PAD - ${#left} - ${#right}))
	if [ "$n" -lt 0 ]; then
		n=0
	fi
	printf '  %s%s%s%s%s%s%s%s\n' "$UI_V" "$pad" "$left" "$UI_CYAN" "$right" "$UI_RESET" "$(ui_fill "$n" ' ')" "$UI_V"
}

# Heading: bold orange (or red on 8-color terminals), no background.
ui_box_banner() {
	printf '  %s%s%s%s\n' "$UI_V" "$UI_BOLD$UI_HEAD" "$(ui_box_text "$1")" "$UI_RESET$UI_V"
}

ui_box_kv() {
	ui_box_line "$(printf '%-8s   %s' "$1" "$2")"
}

# Left title (heading color) and right label (green), same row.
ui_box_head() {
	left=$1
	right=$2
	pad=$(ui_fill "$UI_PAD" ' ')
	gap=$((UI_INNER - UI_PAD - UI_PAD - ${#left} - ${#right}))
	if [ "$gap" -lt 1 ]; then
		gap=1
	fi
	printf '  %s%s%s%s%s%s%s%s%s%s\n' "$UI_V" "$pad" "$UI_BOLD$UI_HEAD" "$left" "$UI_RESET" "$(ui_fill "$gap" ' ')" "$UI_GREEN" "$right" "$pad" "$UI_RESET$UI_V"
}
