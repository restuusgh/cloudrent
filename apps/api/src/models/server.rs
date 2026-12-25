use serde::Serialize;
use sqlx::FromRow;

use super::plan::Plan;

// Hasil JOIN servers + plans (datar)
#[derive(Debug, FromRow)]
pub struct ServerRow {
    pub id: i32,
    pub hostname: String,
    pub status: String,
    pub plan_id: i32,
    pub plan_name: String,
    pub vcpu: i32,
    pub ram_gb: i32,
    pub disk_gb: i32,
    pub price_per_hour: i32,
}

// Bentuk yang dikirim ke frontend (plan bersarang)
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Server {
    pub id: i32,
    pub hostname: String,
    pub plan: Plan,
    pub status: String,
}

impl From<ServerRow> for Server {
    fn from(r: ServerRow) -> Self {
        Server {
            id: r.id,
            hostname: r.hostname,
            status: r.status,
            plan: Plan {
                id: r.plan_id,
                name: r.plan_name,
                vcpu: r.vcpu,
                ram_gb: r.ram_gb,
                disk_gb: r.disk_gb,
                price_per_hour: r.price_per_hour,
            },
        }
    }
}
