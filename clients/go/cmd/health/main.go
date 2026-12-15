package main

import (
	"context"
	"encoding/json"
	"log"
	"os"

	cryptanio "github.com/cryptanio/api-clients/clients/go"
)

func main() {
	client, err := cryptanio.New("", "", 0)
	if err != nil {
		log.Fatal(err)
	}
	status, err := client.GetHealth(context.Background())
	if err != nil {
		log.Fatal(err)
	}
	if err := json.NewEncoder(os.Stdout).Encode(status); err != nil {
		log.Fatal(err)
	}
}
