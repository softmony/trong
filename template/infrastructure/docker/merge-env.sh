#!/bin/sh
# Merge every app .env.example into the project root .env.
# Keys already in .env are left unchanged.
set -eu

root=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
dest=$root/.env

# First run: keep the comments from the root example.
if [ ! -f "$dest" ]; then
	if [ -f "$root/.env.example" ]; then
		cp "$root/.env.example" "$dest"
	else
		printf '# Merged from .env.example files. Existing keys are not overwritten.\n' >"$dest"
	fi
fi

# Add KEY=value from an example when KEY is not already set in .env.
add_missing() {
	example=$1
	while IFS= read -r line || [ -n "$line" ]; do
		case $line in
		'' | \#*) continue ;;
		esac
		key=${line%%=*}
		if grep -q "^${key}=" "$dest"; then
			continue
		fi
		printf '%s\n' "$line" >>"$dest"
	done <"$example"
}

if [ -f "$root/.env.example" ]; then
	add_missing "$root/.env.example"
fi
for example in "$root"/apps/*/.env.example; do
	if [ -f "$example" ]; then
		add_missing "$example"
	fi
done
