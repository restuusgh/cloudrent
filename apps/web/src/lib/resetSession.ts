// Disimpan di memori saja: hilang saat halaman di-refresh atau URL diketik manual
let verified = false

export const grantReset = () => {
  verified = true
}

export const revokeReset = () => {
  verified = false
}

export const canReset = () => verified