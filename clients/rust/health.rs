use cryptanio::Cryptanio;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let api = Cryptanio::new("")?;
    println!("{}", serde_json::to_string_pretty(&api.get_health()?)?);
    Ok(())
}
