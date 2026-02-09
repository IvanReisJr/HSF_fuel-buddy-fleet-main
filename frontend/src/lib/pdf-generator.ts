import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Vehicle, FuelRecord, ServiceRecord, ExpenseRecord } from '@/types/fleet';
import logoHsf from '@/assets/Associacao_Lar_Sao_Francisco.png';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

// Helper para carregar imagem como base64
const getImageData = (url: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.setAttribute('crossOrigin', 'anonymous');
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } else {
        reject(new Error('Canvas context is null'));
      }
    };
    img.onerror = (e) => reject(e);
    img.src = url;
  });
};

export const generateVehicleReport = async (
  vehicle: Vehicle,
  fuelRecords: FuelRecord[],
  serviceRecords: ServiceRecord[],
  period: string
) => {
  const doc = new jsPDF();
  
  // Tentar carregar logo
  try {
    const logoData = await getImageData(logoHsf);
    doc.addImage(logoData, 'PNG', 14, 10, 25, 25);
  } catch (e) {
    console.error('Erro ao carregar logo:', e);
  }

  // Cabeçalho
  doc.setFontSize(22);
  doc.text('Transportes HSF', 105, 20, { align: 'center' });
  
  doc.setFontSize(16);
  doc.text(`Relatório de Performance do Veículo`, 105, 30, { align: 'center' });

  // Dados do Veículo
  doc.setFontSize(12);
  doc.text(`Placa: ${vehicle.plate}`, 14, 45);
  doc.text(`Veículo: ${vehicle.brand} ${vehicle.model}`, 14, 52);
  doc.text(`Período: ${period}`, 14, 59);

  let startY = 70;

  // Tabela de Abastecimentos
  doc.setFontSize(14);
  doc.text('Histórico de Abastecimentos', 14, startY);
  
  if (fuelRecords.length > 0) {
    const fuelData = fuelRecords.map(record => [
      format(new Date(record.date), 'dd/MM/yyyy'),
      `${record.mileage} km`,
      `${record.liters.toFixed(2)} L`,
      formatCurrency(record.totalCost),
      // Calculo de média simples se possível (apenas ilustrativo aqui, ideal seria calcular entre abastecimentos)
      // Como não temos o anterior fácil aqui na lista flat, deixamos sem ou calculamos global
    ]);

    autoTable(doc, {
      startY: startY + 5,
      head: [['Data', 'Km', 'Litros', 'Valor Total']],
      body: fuelData,
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185] },
    });

    // Calcular consumo médio global do período
    const totalDistance = fuelRecords.length > 1 
      ? fuelRecords[0].mileage - fuelRecords[fuelRecords.length - 1].mileage 
      : 0;
    const totalLiters = fuelRecords.reduce((sum, r) => sum + r.liters, 0);
    const averageConsumption = totalLiters > 0 && totalDistance > 0 ? (totalDistance / totalLiters).toFixed(2) : 'N/A';

    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.text(`Média de Consumo Consolidada: ${averageConsumption} km/L`, 14, finalY);
    startY = finalY + 20;
  } else {
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Sem dados de consumo no período', 14, startY + 10);
    doc.setTextColor(0);
    startY += 30;
  }

  // Tabela de Serviços
  doc.setFontSize(14);
  doc.text('Histórico de Serviços', 14, startY);

  if (serviceRecords.length > 0) {
    const serviceData = serviceRecords.map(record => [
      format(new Date(record.date), 'dd/MM/yyyy'),
      record.description,
      record.serviceType,
      formatCurrency(record.cost),
    ]);

    autoTable(doc, {
      startY: startY + 5,
      head: [['Data', 'Descrição', 'Tipo', 'Custo']],
      body: serviceData,
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185] },
    });
  } else {
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Nenhum serviço registrado no período', 14, startY + 10);
    doc.setTextColor(0);
  }

  // Save
  doc.save(`relatorio_${vehicle.plate}_${period.replace(/\//g, '-')}.pdf`);
};

export const generateDashboardReport = async (
  month: string,
  year: number,
  cpk: number,
  vehiclePerformance: { plate: string; brand: string; model: string; kmPerLiter: number; totalCost: number }[]
) => {
  const doc = new jsPDF();

  // Tentar carregar logo centralizada
  try {
    const logoData = await getImageData(logoHsf);
    // Centralizar logo: A4 width = 210mm. Imagem 30mm. (210 - 30) / 2 = 90
    doc.addImage(logoData, 'PNG', 90, 10, 30, 30);
  } catch (e) {
    console.error('Erro ao carregar logo:', e);
  }

  // Cabeçalho
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('Transportes HSF', 105, 50, { align: 'center' });
  
  doc.setFontSize(16);
  doc.setFont('helvetica', 'normal');
  doc.text('Resumo Mensal da Frota', 105, 60, { align: 'center' });
  doc.setFontSize(12);
  doc.text(`Período: ${month}/${year}`, 105, 68, { align: 'center' });

  // KPIs
  doc.setFontSize(14);
  doc.text(`Custo por KM (CPK) Geral: ${formatCurrency(cpk)}/km`, 14, 85);

  // Tabela de Performance
  doc.text('Desempenho dos Veículos', 14, 95);

  // Ordenar por eficiência (km/L)
  const sortedVehicles = [...vehiclePerformance].sort((a, b) => b.kmPerLiter - a.kmPerLiter);

  const tableData = sortedVehicles.map(v => [
    v.plate,
    `${v.brand} ${v.model}`,
    v.kmPerLiter > 0 ? `${v.kmPerLiter.toFixed(2)} km/L` : 'N/A',
    formatCurrency(v.totalCost)
  ]);

  autoTable(doc, {
    startY: 100,
    head: [['Placa', 'Veículo', 'Consumo Médio', 'Custo Total']],
    body: tableData,
    theme: 'striped', // Zebrada (padrão do autoTable é striped, mas garantindo)
    styles: {
      fillColor: [245, 245, 245], // Cinza bem claro para o "zebrado"
      textColor: [0, 0, 0],
      fontSize: 11,
    },
    alternateRowStyles: {
      fillColor: [255, 255, 255], // Branco
    },
    headStyles: { 
      fillColor: [41, 128, 185], // Azul HSF
      textColor: [255, 255, 255],
      fontStyle: 'bold' 
    },
    columnStyles: {
      0: { fontStyle: 'bold' },
      2: { halign: 'right', fontStyle: 'bold' }, // Destaque em negrito Média
      3: { halign: 'right', fontStyle: 'bold' }  // Destaque em negrito Custo Total
    }
  });

  // Rodapé
  const pageCount = (doc as any).internal.getNumberOfPages();
  doc.setFontSize(10);
  doc.setTextColor(100);
  const now = format(new Date(), 'dd/MM/yyyy HH:mm', { locale: ptBR });
  
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.text(
      `Relatório gerado automaticamente pelo Sistema Fuel Buddy Fleet - ${now}`,
      105,
      285,
      { align: 'center' }
    );
  }

  // Save
  doc.save(`resumo_frota_${month}_${year}.pdf`);
};
