import { pool } from '../config/configDb.js';

const subirComprobante = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No se ha subido ningún archivo' });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  res.status(201).json({
    message: 'Comprobante subido exitosamente',
    url: fileUrl,
    filename: req.file.filename,
    originalName: req.file.originalname,
    size: req.file.size
  });
};

const registrarGasto = async (req, res) => {
  const { casaId, monto, descripcion, urlBoleta, categoria, establecimiento } = req.body;
  const usuarioId = req.user?.id || null;
  const isUserAdmin = req.user?.role === 'ADMIN' || req.user?.role === 'Jefa de Aldea';
  const targetCasaId = isUserAdmin ? (casaId || req.user?.houseId || 1) : (req.user?.houseId || casaId || 1);

  try {
    const query = `
      INSERT INTO gastos (casa_id, usuario_id, monto, descripcion, url_boleta, estado, categoria, establecimiento, fecha)
      VALUES ($1, $2, $3, $4, $5, 'PENDIENTE', $6, $7, CURRENT_TIMESTAMP)
      RETURNING *, casa_id AS "casaId", usuario_id AS "usuarioId", url_boleta AS "urlBoleta"
    `;
    const values = [
      targetCasaId,
      usuarioId,
      monto,
      descripcion,
      urlBoleta || null,
      categoria || 'COMESTIBLES',
      establecimiento || null
    ];
    const result = await pool.query(query, values);
    
    res.status(201).json({
      message: 'Gasto registrado exitosamente (Pendiente de aprobación)',
      gasto: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al registrar gasto' });
  }
};

const obtenerGastos = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        g.*, 
        g.casa_id AS "casaId", 
        g.usuario_id AS "usuarioId", 
        g.url_boleta AS "urlBoleta",
        c.nombre AS "casaNombre",
        COALESCE(u.nombre, 'Educadora de Turno') AS "reportadoPor"
      FROM gastos g
      LEFT JOIN casas c ON g.casa_id = c.id
      LEFT JOIN usuarios u ON g.usuario_id = u.id
      ORDER BY g.fecha DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener gastos' });
  }
};

const actualizarEstadoGasto = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  try {
    const result = await pool.query(
      'UPDATE gastos SET estado = $1 WHERE id = $2 RETURNING *, casa_id AS "casaId", url_boleta AS "urlBoleta"',
      [estado, parseInt(id)]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Gasto no encontrado' });
    
    res.json({
      message: `Gasto ${estado.toLowerCase()} exitosamente`,
      gasto: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar estado del gasto' });
  }
};

const actualizarGasto = async (req, res) => {
  const { id } = req.params;
  const { descripcion, monto, casaId, urlBoleta, categoria, establecimiento } = req.body;
  try {
    const gastoRes = await pool.query('SELECT * FROM gastos WHERE id = $1', [parseInt(id)]);
    if (gastoRes.rows.length === 0) return res.status(404).json({ message: 'Gasto no encontrado' });
    
    const gasto = gastoRes.rows[0];
    const newDesc = descripcion || gasto.descripcion;
    const newMonto = monto || gasto.monto;
    const newCasa = casaId || gasto.casa_id;
    const newUrl = urlBoleta !== undefined ? urlBoleta : gasto.url_boleta;
    const newCategoria = categoria || gasto.categoria;
    const newEstablecimiento = establecimiento !== undefined ? establecimiento : gasto.establecimiento;

    const result = await pool.query(
      `UPDATE gastos 
       SET descripcion = $1, monto = $2, casa_id = $3, url_boleta = $4, categoria = $5, establecimiento = $6
       WHERE id = $7
       RETURNING *, casa_id AS "casaId", url_boleta AS "urlBoleta"`,
      [newDesc, newMonto, newCasa, newUrl, newCategoria, newEstablecimiento, parseInt(id)]
    );

    res.json({ message: 'Gasto actualizado', gasto: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar gasto' });
  }
};

const eliminarGasto = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM gastos WHERE id = $1 RETURNING id', [parseInt(id)]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Gasto no encontrado' });
    res.json({ message: 'Gasto eliminado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al eliminar gasto' });
  }
};

export {
  subirComprobante,
  registrarGasto,
  obtenerGastos,
  actualizarEstadoGasto,
  actualizarGasto,
  eliminarGasto
};
